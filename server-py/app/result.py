"""统一响应结构：{code, msg, data}，与原 Express 后端完全一致。"""

from typing import Any


def ok(data: Any = None, msg: str = "success") -> dict:
    return {"code": 1, "msg": msg, "data": data}


def fail(msg: str = "操作失败") -> dict:
    return {"code": 0, "msg": msg, "data": None}
