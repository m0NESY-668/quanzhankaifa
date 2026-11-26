"""部门接口：与原 Express 的 routes/dept.js 一一对应。"""

from fastapi import APIRouter, Body

from ..operlog import OperateLogRoute
from ..result import fail, ok
from ..store import get_state, next_id, transaction
from ..utils import format_now, num, text

router = APIRouter(prefix="/depts", tags=["部门"], route_class=OperateLogRoute)

NAME_MIN, NAME_MAX = 2, 10


def check_name(name: str) -> str:
    if not name:
        return "部门名称不能为空"
    if not NAME_MIN <= len(name) <= NAME_MAX:
        return f"部门名称长度必须在 {NAME_MIN} 到 {NAME_MAX} 个字符之间"
    return ""


def find_dept(depts: list, dept_id: int | None):
    return next((item for item in depts if item["id"] == dept_id), None)


@router.get("", summary="查询全部部门")
def list_depts():
    return ok(get_state()["depts"])


@router.post("", summary="新增部门")
def save_dept(payload: dict | None = Body(default=None)):
    payload = payload or {}
    name = text(payload.get("name"))

    error = check_name(name)
    if error:
        return fail(error)

    with transaction() as state:
        if any(item["name"] == name for item in state["depts"]):
            return fail(f"部门「{name}」已存在")
        item = {"id": next_id("dept"), "name": name, "updateTime": format_now()}
        state["depts"].insert(0, item)
    return ok(item)


@router.get("/{dept_id}", summary="查询单个部门")
def get_dept(dept_id: str):
    item = find_dept(get_state()["depts"], num(dept_id))
    if item is None:
        return fail("部门不存在")
    return ok(item)


@router.put("", summary="修改部门")
def update_dept(payload: dict | None = Body(default=None)):
    payload = payload or {}
    dept_id = num(payload.get("id"))
    name = text(payload.get("name"))

    with transaction() as state:
        item = find_dept(state["depts"], dept_id)
        if item is None:
            return fail("部门不存在")

        error = check_name(name)
        if error:
            return fail(error)
        if any(d["name"] == name and d["id"] != dept_id for d in state["depts"]):
            return fail(f"部门「{name}」已存在")

        item["name"] = name
        item["updateTime"] = format_now()
        # 部门改名后，同步员工列表里的部门名称
        for employee in state["emps"]:
            if employee["deptId"] == dept_id:
                employee["deptName"] = name
    return ok(None)


@router.delete("/{dept_id}", summary="删除部门")
def delete_dept(dept_id: str):
    with transaction() as state:
        index = next(
            (i for i, item in enumerate(state["depts"]) if item["id"] == num(dept_id)), -1
        )
        if index == -1:
            return fail("部门不存在")

        count = sum(1 for employee in state["emps"] if employee["deptId"] == num(dept_id))
        if count > 0:
            return fail(f"该部门下还有 {count} 名员工，请先调整员工所属部门")

        state["depts"].pop(index)
    return ok(None)
