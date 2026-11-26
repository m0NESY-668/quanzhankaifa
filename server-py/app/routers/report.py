"""统计接口：图表数据，字段结构与原 Express 后端一致。"""

from fastapi import APIRouter

from ..constants import DEGREES, JOBS
from ..operlog import OperateLogRoute
from ..result import ok
from ..store import get_state

router = APIRouter(prefix="/report", tags=["统计"], route_class=OperateLogRoute)


@router.get("/empJobData", summary="员工职位分布")
def emp_job_data():
    employees = get_state()["emps"]
    job_list = []
    data_list = []
    # 只统计有效职位 1~5，“其他”不参与统计
    for code in range(1, 6):
        job_list.append(JOBS[code])
        data_list.append(sum(1 for emp in employees if emp["job"] == code))
    return ok({"jobList": job_list, "dataList": data_list})


@router.get("/empGenderData", summary="员工性别分布")
def emp_gender_data():
    employees = get_state()["emps"]
    male = sum(1 for emp in employees if emp["gender"] == 1)
    female = sum(1 for emp in employees if emp["gender"] == 2)
    return ok([{"name": "男", "value": male}, {"name": "女", "value": female}])


@router.get("/studentCountData", summary="班级人数统计")
def student_count_data():
    state = get_state()
    clazz_list = [clazz["name"] for clazz in state["clazzs"]]
    data_list = [
        sum(1 for stu in state["students"] if stu["clazzId"] == clazz["id"])
        for clazz in state["clazzs"]
    ]
    return ok({"clazzList": clazz_list, "dataList": data_list})


@router.get("/studentDegreeData", summary="学员学历分布")
def student_degree_data():
    students = get_state()["students"]
    data = []
    for code in range(1, 7):
        value = sum(1 for stu in students if stu["degree"] == code)
        if value > 0:
            data.append({"name": DEGREES[code], "value": value})
    return ok(data)
