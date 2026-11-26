"""JSON 文件持久化：内存 state + 落盘，配一把线程锁保证读-改-写不打架。

路由都用普通 def（同步），FastAPI 会放到线程池里执行，所以这里用 threading 锁。
"""

import json
import threading
from contextlib import contextmanager
from typing import Any, Iterator

from .config import DATA_DIR, DATA_FILE
from .seed import create_seed_data
from .utils import num

TABLES = {"dept": "depts", "emp": "emps", "clazz": "clazzs", "student": "students", "log": "logs"}
MAX_LOGS = 500

_lock = threading.RLock()
_state: dict[str, Any] | None = None


def normalize(target: Any) -> dict:
    """补齐缺省字段，并把自增序号修正到不小于已有最大 id。"""
    if not isinstance(target, dict):
        target = create_seed_data()
    seq = target.setdefault("seq", {})
    for key, table in TABLES.items():
        rows = target.get(table)
        if not isinstance(rows, list):
            rows = target[table] = []
        max_id = max(
            (num(item.get("id")) or 0 for item in rows if isinstance(item, dict)), default=0
        )
        seq[key] = max(num(seq.get(key)) or 0, max_id)
    return target


def load() -> dict:
    global _state
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    raw = None
    if DATA_FILE.exists():
        try:
            raw = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except (ValueError, UnicodeDecodeError) as exc:
            print(f"[store] 数据文件损坏，已重新初始化：{exc}")
    first_run = raw is None
    _state = normalize(raw)
    save()
    if first_run:
        print(f"[store] 已初始化演示数据：{DATA_FILE}")
    return _state


def save() -> None:
    if _state is None:
        return
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(_state, ensure_ascii=False, indent="\t"), encoding="utf-8")


def get_state() -> dict:
    if _state is None:
        load()
    return _state


def next_id(key: str) -> int:
    state = get_state()
    seq = state.setdefault("seq", {})
    seq[key] = (num(seq.get(key)) or 0) + 1
    return seq[key]


@contextmanager
def transaction() -> Iterator[dict]:
    """一次读-改-写：全程持锁，退出时落盘（异常也会落盘，见 load 的容错）。"""
    with _lock:
        state = get_state()
        yield state
        save()


def append_log(entry: dict) -> None:
    """写入操作日志，保留最近 500 条。"""
    with transaction() as state:
        state["logs"].insert(0, entry)
        del state["logs"][MAX_LOGS:]
