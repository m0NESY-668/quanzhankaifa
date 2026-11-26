"""员工接口：与原 Express 的 routes/emp.js 一一对应。"""

import re

from fastapi import APIRouter, Body, Query

from ..operlog import OperateLogRoute
from ..result import fail, ok
from ..store import get_state, next_id, transaction
from ..utils import (
    format_now,
    is_blank,
    num,
    numeric,
    page_params,
    paginate,
    parse_ids,
    text,
)

router = APIRouter(prefix="/emps", tags=["员工"], route_class=OperateLogRoute)

PHONE_RE = re.compile(r"^1[3-9]\d{9}$")


def normalize_expr_list(raw) -> list[dict]:
    """把前端传来的工作经历清洗成统一结构，空行丢掉。"""
    if not isinstance(raw, list):
        return []
    result = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        cleaned = {
            "begin": text(item.get("begin")),
            "end": text(item.get("end")),
            "company": text(item.get("company")),
            "job": text(item.get("job")),
        }
        if any(cleaned.values()):
            result.append(cleaned)
    return result


def validate(payload: dict) -> str:
    username = text(payload.get("username"))
    name = text(payload.get("name"))
    if not username:
        return "用户名不能为空"
    if not 2 <= len(username) <= 20:
        return "用户名长度必须在 2 到 20 个字符之间"
    if not name:
        return "姓名不能为空"
    if not 2 <= len(name) <= 10:
        return "姓名长度必须在 2 到 10 个字符之间"
    if num(payload.get("gender")) not in (1, 2):
        return "请选择性别"
    if not PHONE_RE.match(text(payload.get("phone"))):
        return "请输入合法的手机号"
    if not is_blank(payload.get("salary")) and numeric(payload.get("salary")) is None:
        return "薪资必须是数字"
    return ""


def build_fields(payload: dict, state: dict) -> dict:
    """组装要落库的字段（白名单），deptName 由 deptId 反查得到。"""
    dept_id = num(payload.get("deptId"))
    dept = next((d for d in state["depts"] if d["id"] == dept_id), None)
    return {
        "username": text(payload.get("username")),
        "name": text(payload.get("name")),
        "gender": num(payload.get("gender")),
        "phone": text(payload.get("phone")),
        "job": num(payload.get("job")) or None,
        "salary": None if is_blank(payload.get("salary")) else numeric(payload.get("salary")),
        "deptId": dept_id,
        "deptName": dept["name"] if dept else "",
        "entryDate": text(payload.get("entryDate")),
        "image": text(payload.get("image")),
        "exprList": normalize_expr_list(payload.get("exprList")),
    }


@router.get("", summary="分页条件查询员工")
def page_emps(
    name: str | None = None,
    gender: str | None = None,
    begin: str | None = None,
    end: str | None = None,
    page: str | None = None,
    page_size: str | None = Query(default=None, alias="pageSize"),
):
    current, size = page_params(page, page_size)
    rows = [
        item for item in get_state()["emps"]
        if (is_blank(name) or text(name) in item["name"])
        and (is_blank(gender) or item["gender"] == num(gender))
        and (is_blank(begin) or (item.get("entryDate") and item["entryDate"] >= text(begin)))
        and (is_blank(end) or (item.get("entryDate") and item["entryDate"] <= text(end)))
    ]
    return ok(paginate(rows, current, size))


# 固定路径必须写在 /{emp_id} 之前
@router.get("/list", summary="查询全部员工")
def list_emps():
    return ok(get_state()["emps"])


@router.post("", summary="新增员工")
def save_emp(payload: dict | None = Body(default=None)):
    payload = payload or {}

    error = validate(payload)
    if error:
        return fail(error)

    with transaction() as state:
        username = text(payload.get("username"))
        if any(item["username"] == username for item in state["emps"]):
            return fail(f"用户名「{username}」已存在")

        fields = build_fields(payload, state)
        if fields["deptId"] is not None and not fields["deptName"]:
            return fail("所属部门不存在")

        item = {"id": next_id("emp"), **fields, "updateTime": format_now()}
        state["emps"].insert(0, item)
    return ok(item)


@router.get("/{emp_id}", summary="查询单个员工")
def get_emp(emp_id: str):
    item = next((e for e in get_state()["emps"] if e["id"] == num(emp_id)), None)
    if item is None:
        return fail("员工不存在")
    return ok(item)


@router.put("", summary="修改员工")
def update_emp(payload: dict | None = Body(default=None)):
    payload = payload or {}
    emp_id = num(payload.get("id"))

    with transaction() as state:
        item = next((e for e in state["emps"] if e["id"] == emp_id), None)
        if item is None:
            return fail("员工不存在")

        error = validate(payload)
        if error:
            return fail(error)

        username = text(payload.get("username"))
        if any(e["username"] == username and e["id"] != emp_id for e in state["emps"]):
            return fail(f"用户名「{username}」已存在")

        fields = build_fields(payload, state)
        if fields["deptId"] is not None and not fields["deptName"]:
            return fail("所属部门不存在")

        item.update(fields)
        item["updateTime"] = format_now()

        # 员工改名后，同步班级里记录的班主任姓名
        for clazz in state["clazzs"]:
            if clazz["masterId"] == emp_id:
                clazz["masterName"] = item["name"]
    return ok(None)


@router.delete("/{emp_ids}", summary="删除员工（支持 1,2,3 批量）")
def delete_emp(emp_ids: str):
    ids = parse_ids(emp_ids)
    if not ids:
        return fail("请选择要删除的员工")

    with transaction() as state:
        used = [c for c in state["clazzs"] if c["masterId"] in ids]
        if used:
            names = "、".join(c["name"] for c in used)
            return fail(f"员工是班级「{names}」的班主任，请先更换班主任")

        before = len(state["emps"])
        state["emps"] = [e for e in state["emps"] if e["id"] not in ids]
        if len(state["emps"]) == before:
            return fail("员工不存在")
    return ok(None)
