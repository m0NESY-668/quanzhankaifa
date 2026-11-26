"""班级接口：与原 Express 的 routes/clazz.js 一一对应。"""

from fastapi import APIRouter, Body, Query

from ..operlog import OperateLogRoute
from ..result import fail, ok
from ..store import get_state, next_id, transaction
from ..utils import format_now, is_blank, num, page_params, paginate, text

router = APIRouter(prefix="/clazzs", tags=["班级"], route_class=OperateLogRoute)


def find_master(state: dict, master_id: int | None):
    if master_id is None:
        return None
    return next((emp for emp in state["emps"] if emp["id"] == master_id), None)


def validate(payload: dict, state: dict, self_id: int) -> str:
    name = text(payload.get("name"))
    if not name:
        return "班级名称不能为空"
    if not text(payload.get("beginDate")):
        return "开课时间不能为空"
    if not text(payload.get("endDate")):
        return "结课时间不能为空"
    if not num(payload.get("subject")):
        return "学科不能为空"
    if text(payload.get("beginDate")) > text(payload.get("endDate")):
        return "结课时间必须晚于开课时间"
    if any(item["name"] == name and item["id"] != self_id for item in state["clazzs"]):
        return f"班级「{name}」已存在"
    return ""


@router.get("", summary="分页条件查询班级")
def page_clazzs(
    name: str | None = None,
    begin: str | None = None,
    end: str | None = None,
    page: str | None = None,
    page_size: str | None = Query(default=None, alias="pageSize"),
):
    current, size = page_params(page, page_size)
    rows = [
        item for item in get_state()["clazzs"]
        if (is_blank(name) or text(name) in item["name"])
        and (is_blank(begin) or item["beginDate"] >= text(begin))
        and (is_blank(end) or item["endDate"] <= text(end))
    ]
    return ok(paginate(rows, current, size))


# 固定路径必须写在 /{clazz_id} 之前，否则会被当成 id
@router.get("/list", summary="查询全部班级")
def list_clazzs():
    return ok(get_state()["clazzs"])


@router.post("", summary="新增班级")
def save_clazz(payload: dict | None = Body(default=None)):
    payload = payload or {}

    with transaction() as state:
        error = validate(payload, state, 0)
        if error:
            return fail(error)

        master_id = num(payload.get("masterId"))
        master = find_master(state, master_id)
        if master_id is not None and master is None:
            return fail("班主任不存在")

        item = {
            "id": next_id("clazz"),
            "name": text(payload.get("name")),
            "room": text(payload.get("room")),
            "masterId": master_id,
            "masterName": master["name"] if master else "",
            "beginDate": text(payload.get("beginDate")),
            "endDate": text(payload.get("endDate")),
            "status": text(payload.get("status")) or "未开班",
            "subject": num(payload.get("subject")),
            "updateTime": format_now(),
        }
        state["clazzs"].insert(0, item)
    return ok(item)


@router.get("/{clazz_id}", summary="查询单个班级")
def get_clazz(clazz_id: str):
    item = next((c for c in get_state()["clazzs"] if c["id"] == num(clazz_id)), None)
    if item is None:
        return fail("班级不存在")
    return ok(item)


@router.put("", summary="修改班级")
def update_clazz(payload: dict | None = Body(default=None)):
    payload = payload or {}
    clazz_id = num(payload.get("id"))

    with transaction() as state:
        item = next((c for c in state["clazzs"] if c["id"] == clazz_id), None)
        if item is None:
            return fail("班级不存在")

        error = validate(payload, state, clazz_id or 0)
        if error:
            return fail(error)

        master_id = num(payload.get("masterId"))
        master = find_master(state, master_id)
        if master_id is not None and master is None:
            return fail("班主任不存在")

        name = text(payload.get("name"))
        item["name"] = name
        item["room"] = text(payload.get("room"))
        item["masterId"] = master_id
        item["masterName"] = master["name"] if master else ""
        item["beginDate"] = text(payload.get("beginDate"))
        item["endDate"] = text(payload.get("endDate"))
        item["subject"] = num(payload.get("subject"))
        if not is_blank(payload.get("status")):
            item["status"] = text(payload.get("status"))
        item["updateTime"] = format_now()

        # 班级改名后，同步学员列表里的班级名称
        for stu in state["students"]:
            if stu["clazzId"] == clazz_id:
                stu["clazzName"] = name
    return ok(None)


@router.delete("/{clazz_id}", summary="删除班级")
def delete_clazz(clazz_id: str):
    with transaction() as state:
        index = next(
            (i for i, item in enumerate(state["clazzs"]) if item["id"] == num(clazz_id)), -1
        )
        if index == -1:
            return fail("班级不存在")

        count = sum(1 for stu in state["students"] if stu["clazzId"] == num(clazz_id))
        if count > 0:
            return fail(f"该班级下还有 {count} 名学员，请先移除学员后再删除")

        state["clazzs"].pop(index)
    return ok(None)
