"""查询参数解析与分页工具，行为与原 Express 的 utils.js 一致。"""

from datetime import datetime
from typing import Any

DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 200


def format_now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def text(value: Any) -> str:
    """转成去首尾空格的字符串；None 视为空串。"""
    if value is None:
        return ""
    return str(value).strip()


def num(value: Any) -> int | None:
    """数字参数；空串或非法值返回 None（对应 JS 里的 NaN）。"""
    raw = text(value)
    if not raw:
        return None
    try:
        return int(raw)
    except ValueError:
        return None


def numeric(value: Any) -> int | float | None:
    """数值参数（允许小数），非法值返回 None。"""
    raw = text(value)
    if not raw:
        return None
    try:
        number = float(raw)
    except ValueError:
        return None
    return int(number) if number.is_integer() else number


def is_blank(value: Any) -> bool:
    return text(value) == ""


def page_params(page: Any, page_size: Any) -> tuple[int, int]:
    current = num(page) or 1
    size = num(page_size) or DEFAULT_PAGE_SIZE
    return max(1, current), min(MAX_PAGE_SIZE, max(1, size))


def paginate(rows: list, page: int, page_size: int) -> dict:
    start = (page - 1) * page_size
    return {"total": len(rows), "rows": rows[start:start + page_size]}


def parse_ids(value: Any) -> list[int]:
    """解析 "1,2,3" / 1 / [1,2,3]，去重并保持顺序。"""
    if isinstance(value, (list, tuple)):
        raw = ",".join(str(item) for item in value)
    else:
        raw = str(value or "")
    result: list[int] = []
    for part in raw.split(","):
        part = part.strip()
        if part.isdigit() and int(part) > 0 and int(part) not in result:
            result.append(int(part))
    return result
