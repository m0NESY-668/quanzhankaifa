"""操作日志接口。"""

from fastapi import APIRouter, Query

from ..operlog import OperateLogRoute
from ..result import ok
from ..store import get_state
from ..utils import page_params, paginate

router = APIRouter(prefix="/logs", tags=["日志"], route_class=OperateLogRoute)


@router.get("/page", summary="分页查询操作日志（新的在前）")
def page_logs(
    page: str | None = None,
    page_size: str | None = Query(default=None, alias="pageSize"),
):
    current, size = page_params(page, page_size)
    # sorted 是稳定排序：同一秒内的记录保持写入顺序（新的在前）
    rows = sorted(get_state()["logs"], key=lambda item: item["operateTime"], reverse=True)
    return ok(paginate(rows, current, size))
