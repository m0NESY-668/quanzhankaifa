"""操作日志：只记写操作（POST/PUT/DELETE/PATCH），对应 Express 的 operationLog 中间件。

实现方式是自定义 APIRoute：在业务处理完之后拿到响应体，再落一条日志。
"""

import json
import time

from fastapi import Request, Response
from fastapi.routing import APIRoute

from .store import append_log, next_id
from .utils import format_now

WRITE_METHODS = {"POST", "PUT", "DELETE", "PATCH"}

# 路径首段 → 原 Java 后端的 Controller 名
CONTROLLERS = {
    "depts": "Dept",
    "clazzs": "Clazz",
    "emps": "Emp",
    "students": "Student",
    "logs": "Log",
    "report": "Report",
    "upload": "Upload",
}

MAX_TEXT = 500
_DROP_HEADERS = {"content-length", "content-type", "transfer-encoding"}


def controller_of(path: str) -> str:
    first = next((seg for seg in path.split("/") if seg), "unknown")
    name = CONTROLLERS.get(first) or first[:1].upper() + first[1:]
    return f"com.itheima.controller.{name}Controller"


def method_of(method: str, path: str) -> str:
    segs = [seg for seg in path.split("/") if seg]
    if segs[:1] == ["report"]:
        return segs[1] if len(segs) > 1 else "report"
    if method == "POST":
        return "save"
    if method == "PUT":
        return "violation" if "violation" in segs else "update"
    if method == "DELETE":
        return "delete"
    if len(segs) > 1 and segs[1] == "page":
        return "page"
    if len(segs) > 1 and segs[1] == "list":
        return "list"
    return "getById" if len(segs) > 1 else "list"


def stringify_params(raw_body: bytes, url: str) -> str:
    try:
        payload = json.loads(raw_body) if raw_body else None
    except ValueError:
        payload = None
    text = json.dumps(payload, ensure_ascii=False) if isinstance(payload, dict) and payload else url
    return text if len(text) <= MAX_TEXT else f"{text[:MAX_TEXT]}..."


def record(request: Request, raw_body: bytes, response_body: bytes, cost_ms: int) -> None:
    try:
        payload = json.loads(response_body) if response_body else {}
    except ValueError:
        payload = {}
    url = request.url.path + (f"?{request.url.query}" if request.url.query else "")
    append_log({
        "id": next_id("log"),
        "operateEmpName": "admin",
        "operateTime": format_now(),
        "className": controller_of(request.url.path),
        "methodName": method_of(request.method, request.url.path),
        "costTime": max(1, cost_ms),
        "methodParams": stringify_params(raw_body, url),
        "returnValue": f"Result(code={payload.get('code', '-')}, msg={payload.get('msg', '-')})",
    })


class OperateLogRoute(APIRoute):
    def get_route_handler(self):
        original = super().get_route_handler()

        async def handler(request: Request) -> Response:
            if request.method not in WRITE_METHODS:
                return await original(request)

            started = time.perf_counter()
            raw_body = await request.body()      # Starlette 会缓存，业务代码照常读
            response = await original(request)
            cost_ms = int((time.perf_counter() - started) * 1000)

            body = getattr(response, "body", None)
            if body is None:
                # 流式响应：读完 body_iterator 后原响应不能再返回，必须重建一个
                chunks = [chunk async for chunk in response.body_iterator]
                body = b"".join(chunks)
                headers = {
                    k: v for k, v in response.headers.items() if k.lower() not in _DROP_HEADERS
                }
                response = Response(
                    content=body,
                    status_code=response.status_code,
                    headers=headers,
                    media_type=response.media_type,
                )
            # 404 / 500 之类的异常请求不记业务日志
            if response.status_code < 400:
                record(request, raw_body, bytes(body), cost_ms)
            return response

        return handler
