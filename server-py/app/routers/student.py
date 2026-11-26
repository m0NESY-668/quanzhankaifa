"""学员接口：与原 Express 的 routes/student.js 一一对应。"""

import re

from fastapi import APIRouter, Body, Query

from ..operlog import OperateLogRoute
from ..result import fail, ok
from ..store import get_state, next_id, transaction
from ..utils import format_now, is_blank, num, page_params, paginate, parse_ids, text

router = APIRouter(prefix="/students", tags=["学员"], route_class=OperateLogRoute)

PHONE_RE = re.compile(r"^1[3-9]\d{9}$")
ID_CARD_RE = re.compile(r"^\d{18}$")


def validate(payload: dict) -> str:
    name = text(payload.get("name"))
    if not name:
        return "姓名不能为空"
    if not 2 <= len(name) <= 10:
        return "姓名长度必须在 2 到 10 个字符之间"
    if len(text(payload.get("no"))) != 10:
        return "学号长度为 10 个字符"
    if num(payload.get("gender")) not in (1, 2):
        return "请选择性别"
    if not PHONE_RE.match(text(payload.get("phone"))):
        return "请输入合法的手机号"
    if not ID_CARD_RE.match(text(payload.get("idCard"))):
        return "请输入合法的身份证号"
    if num(payload.get("isCollege")) not in (0, 1):
        return "请选择是否院校学员"
    return ""


def build_fields(payload: dict, state: dict) -> dict:
    """组装要落库的字段，clazzName 由 clazzId 反查得到。"""
    clazz_id = num(payload.get("clazzId"))
    clazz = next((c for c in state["clazzs"] if c["id"] == clazz_id), None)
    return {
        "name": text(payload.get("name")),
        "no": text(payload.get("no")),
        "clazzId": clazz_id,
        "clazzName": clazz["name"] if clazz else "",
        "gender": num(payload.get("gender")),
        "phone": text(payload.get("phone")),
        "idCard": text(payload.get("idCard")),
        "isCollege": num(payload.get("isCollege")),
        "address": text(payload.get("address")),
        "degree": num(payload.get("degree")),
        "graduationDate": text(payload.get("graduationDate")),
    }


@router.get("", summary="分页条件查询学员")
def page_students(
    name: str | None = None,
    clazz_id: str | None = Query(default=None, alias="clazzId"),
    degree: str | None = None,
    page: str | None = None,
    page_size: str | None = Query(default=None, alias="pageSize"),
):
    current, size = page_params(page, page_size)
    rows = [
        item for item in get_state()["students"]
        if (is_blank(name) or text(name) in item["name"])
        and (is_blank(clazz_id) or item["clazzId"] == num(clazz_id))
        and (is_blank(degree) or item["degree"] == num(degree))
    ]
    return ok(paginate(rows, current, size))


@router.post("", summary="新增学员")
def save_student(payload: dict | None = Body(default=None)):
    payload = payload or {}

    error = validate(payload)
    if error:
        return fail(error)

    with transaction() as state:
        no = text(payload.get("no"))
        if any(item["no"] == no for item in state["students"]):
            return fail(f"学号「{no}」已存在")

        fields = build_fields(payload, state)
        if fields["clazzId"] is not None and not fields["clazzName"]:
            return fail("所属班级不存在")

        item = {
            "id": next_id("student"),
            **fields,
            "violationCount": 0,
            "violationScore": 0,
            "updateTime": format_now(),
        }
        state["students"].insert(0, item)
    return ok(item)


# 违纪处理必须写在 /{student_id} 之前
@router.put("/violation/{student_id}/{score}", summary="违纪处理（次数 +1、扣分累加）")
def violation(student_id: str, score: str):
    try:
        points = float(score)
    except ValueError:
        return fail("违纪扣分必须是大于等于 0 的数字")
    if points < 0:
        return fail("违纪扣分必须是大于等于 0 的数字")

    with transaction() as state:
        item = next((s for s in state["students"] if s["id"] == num(student_id)), None)
        if item is None:
            return fail("学员不存在")

        item["violationCount"] = (item.get("violationCount") or 0) + 1
        item["violationScore"] = round((item.get("violationScore") or 0) + points, 2)
        item["updateTime"] = format_now()
    return ok(None)


@router.get("/{student_id}", summary="查询单个学员")
def get_student(student_id: str):
    item = next((s for s in get_state()["students"] if s["id"] == num(student_id)), None)
    if item is None:
        return fail("学员不存在")
    return ok(item)


@router.put("", summary="修改学员")
def update_student(payload: dict | None = Body(default=None)):
    payload = payload or {}
    student_id = num(payload.get("id"))

    with transaction() as state:
        item = next((s for s in state["students"] if s["id"] == student_id), None)
        if item is None:
            return fail("学员不存在")

        error = validate(payload)
        if error:
            return fail(error)

        no = text(payload.get("no"))
        if any(s["no"] == no and s["id"] != student_id for s in state["students"]):
            return fail(f"学号「{no}」已存在")

        fields = build_fields(payload, state)
        if fields["clazzId"] is not None and not fields["clazzName"]:
            return fail("所属班级不存在")

        # 违纪次数/扣分由违纪接口维护，这里不覆盖
        item.update(fields)
        item["updateTime"] = format_now()
    return ok(None)


@router.delete("/{student_ids}", summary="删除学员（支持 1,2,3 批量）")
def delete_student(student_ids: str):
    ids = parse_ids(student_ids)
    if not ids:
        return fail("请选择要删除的学员")

    with transaction() as state:
        before = len(state["students"])
        state["students"] = [s for s in state["students"] if s["id"] not in ids]
        if len(state["students"]) == before:
            return fail("学员不存在")
    return ok(None)
