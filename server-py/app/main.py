"""Tlias 智能学习辅助系统 —— FastAPI 后端入口。

接口路径、请求参数、响应结构与原 Express 后端完全一致，
前端只需把 utils/request.js 里的 BASE_URL 改成 http://localhost:8000。
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from .config import UPLOAD_DIR
from .result import fail, ok
from .routers import clazz, dept, emp, log, report, student, upload
from .store import load

ENDPOINTS = [
    "GET    /depts              查询全部部门",
    "POST   /depts              新增部门",
    "GET    /depts/{id}         查询部门",
    "PUT    /depts              修改部门",
    "DELETE /depts/{id}         删除部门",
    "GET    /clazzs             分页查询班级",
    "GET    /clazzs/list        查询全部班级",
    "POST   /clazzs             新增班级",
    "GET    /clazzs/{id}        查询班级",
    "PUT    /clazzs             修改班级",
    "DELETE /clazzs/{id}        删除班级",
    "GET    /emps               分页查询员工",
    "GET    /emps/list          查询全部员工",
    "POST   /emps               新增员工",
    "GET    /emps/{id}          查询员工",
    "PUT    /emps               修改员工",
    "DELETE /emps/{ids}         删除员工（支持 1,2,3）",
    "GET    /students           分页查询学员",
    "POST   /students           新增学员",
    "GET    /students/{id}      查询学员",
    "PUT    /students           修改学员",
    "PUT    /students/violation/{id}/{score}   违纪扣分",
    "DELETE /students/{ids}     删除学员（支持 1,2,3）",
    "GET    /logs/page          分页查询操作日志",
    "GET    /report/empJobData          员工职位分布",
    "GET    /report/empGenderData       员工性别分布",
    "GET    /report/studentCountData    班级人数统计",
    "GET    /report/studentDegreeData   学员学历分布",
    "POST   /upload             上传图片（字段名 file）",
]


@asynccontextmanager
async def lifespan(_: FastAPI):
    load()
    yield


app = FastAPI(
    title="Tlias 智能学习辅助系统 API",
    description="FastAPI 版后端，接口与原 Express 后端一致；交互式文档见 /docs",
    version="1.0.0",
    lifespan=lifespan,
    # 关掉自动尾斜杠跳转，路径写错直接 404，与 Express 行为一致
    redirect_slashes=False,
)

# 允许 uni-app H5 / 真机调试时的跨域请求
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.middleware("http")
async def catch_errors(request: Request, call_next):
    """兜底异常：不把堆栈抛给前端，也避免默认的 HTML 500 破坏响应契约。"""
    try:
        return await call_next(request)
    except Exception as exc:  # noqa: BLE001
        print("[error]", repr(exc))
        return JSONResponse(fail("服务器内部错误"), status_code=500)


# 上传的图片按静态资源访问
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

for module in (dept, clazz, emp, student, log, report, upload):
    app.include_router(module.router)


@app.get("/", tags=["说明"], summary="接口总览")
def index():
    return ok({
        "name": "tlias-server",
        "description": "Tlias 智能学习辅助系统 FastAPI 后端",
        "docs": "/docs",
        "endpoints": ENDPOINTS,
    })


@app.exception_handler(RequestValidationError)
async def on_validation_error(request: Request, exc: RequestValidationError):
    # 参数解析失败也走业务错误，保证前端拿到的永远是 {code:0, msg}
    return JSONResponse(fail("请求参数不合法"))


@app.exception_handler(StarletteHTTPException)
async def on_http_error(request: Request, exc: StarletteHTTPException):
    if exc.status_code == 404:
        return JSONResponse(
            fail(f"接口不存在: {request.method} {request.url.path}"), status_code=404
        )
    return JSONResponse(fail(str(exc.detail)), status_code=200)
