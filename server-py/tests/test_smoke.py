"""接口回归测试：在 server-py 目录执行 `python -m pytest -q`。

与 server/test/smoke.js 覆盖同一批用例；数据写在临时目录，跑完自动丢弃。
注：静态图片访问由真实服务的冒烟测试覆盖（这里挂载点仍指向仓库目录）。
"""

import base64

import pytest
from fastapi.testclient import TestClient

from app import store
from app.main import app
from app.routers import upload as upload_module

PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
)


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "DATA_DIR", tmp_path)
    monkeypatch.setattr(store, "DATA_FILE", tmp_path / "db.json")
    monkeypatch.setattr(store, "_state", None)
    uploads = tmp_path / "uploads"
    uploads.mkdir()
    monkeypatch.setattr(upload_module, "UPLOAD_DIR", uploads)
    with TestClient(app) as test_client:
        yield test_client


def test_接口回归(client):
    # ---------- 基础 ----------
    home = client.get("/")
    assert home.status_code == 200 and home.json()["code"] == 1

    missing = client.get("/not-exists")
    assert missing.status_code == 404 and missing.json()["code"] == 0

    # ---------- 部门 ----------
    depts = client.get("/depts").json()["data"]
    assert isinstance(depts, list) and len(depts) >= 3

    added = client.post("/depts", json={"name": "冒烟测试部"}).json()
    assert added["code"] == 1 and added["data"]["id"] > 0
    dept_id = added["data"]["id"]

    assert client.post("/depts", json={"name": "冒烟测试部"}).json()["code"] == 0
    assert client.get(f"/depts/{dept_id}").json()["data"]["name"] == "冒烟测试部"
    assert client.put("/depts", json={"id": dept_id, "name": "冒烟测试部改"}).json()["code"] == 1
    assert client.delete("/depts/1").json()["code"] == 0          # 部门下有员工

    # ---------- 班级 ----------
    page = client.get("/clazzs", params={"begin": "", "end": "", "name": "", "page": 1, "pageSize": 2})
    assert page.json()["data"]["total"] >= 4 and len(page.json()["data"]["rows"]) == 2
    assert len(client.get("/clazzs/list").json()["data"]) >= 4     # 不能被 /{id} 抢走

    clazz = client.post("/clazzs", json={
        "name": "冒烟测试就业999期", "room": "999教室",
        "beginDate": "2024-07-01", "endDate": "2024-12-01",
        "subject": 1, "masterId": 1,
    }).json()
    assert clazz["code"] == 1 and clazz["data"]["masterName"] == "张三"
    clazz_id = clazz["data"]["id"]

    bad_time = client.post("/clazzs", json={
        "name": "冒烟测试时间错乱班", "beginDate": "2024-12-01",
        "endDate": "2024-01-01", "subject": 1,
    }).json()
    assert bad_time["code"] == 0

    assert client.get(f"/clazzs/{clazz_id}").json()["data"]["room"] == "999教室"
    assert client.put("/clazzs", json={
        "id": clazz_id, "name": "冒烟测试就业999期改", "room": "998教室",
        "beginDate": "2024-07-01", "endDate": "2024-12-01",
        "subject": 2, "masterId": 2,
    }).json()["code"] == 1

    # ---------- 员工 ----------
    emp_page = client.get("/emps", params={
        "name": "", "gender": "", "begin": "", "end": "", "page": 1, "pageSize": 10,
    }).json()["data"]
    assert emp_page["total"] >= 6 and isinstance(emp_page["rows"], list)

    filtered = client.get("/emps", params={
        "name": "张", "gender": 1, "begin": "", "end": "", "page": 1, "pageSize": 10,
    }).json()["data"]
    assert filtered["total"] >= 1 and all("张" in row["name"] for row in filtered["rows"])

    emp = client.post("/emps", json={
        "username": "smokeuser", "name": "冒烟员工", "gender": 2,
        "phone": "13700000000", "job": 2, "salary": 9000, "deptId": dept_id,
        "entryDate": "2024-02-02", "image": "",
        "exprList": [{"begin": "2020-01-01", "end": "2024-01-01", "company": "测试公司", "job": "讲师"}],
    }).json()
    assert emp["code"] == 1 and emp["data"]["deptName"] == "冒烟测试部改"
    assert len(emp["data"]["exprList"]) == 1
    emp_id = emp["data"]["id"]

    assert client.get(f"/emps/{emp_id}").json()["data"]["username"] == "smokeuser"
    assert client.put("/emps", json={
        "id": emp_id, "username": "smokeuser", "name": "冒烟员工改", "gender": 2,
        "phone": "13700000001", "job": 2, "salary": 9100, "deptId": dept_id,
        "entryDate": "2024-02-02", "image": "", "exprList": [],
    }).json()["code"] == 1
    assert client.post("/emps", json={
        "username": "smokebad", "name": "冒烟坏号", "gender": 1,
        "phone": "123", "job": 1, "deptId": 1,
    }).json()["code"] == 0

    # ---------- 学员 ----------
    stu_page = client.get("/students", params={
        "clazzId": "", "degree": "", "name": "", "page": 1, "pageSize": 10,
    }).json()["data"]
    assert stu_page["total"] >= 5 and isinstance(stu_page["rows"], list)

    stu = client.post("/students", json={
        "name": "冒烟学员", "no": "2024999999", "clazzId": clazz_id, "gender": 1,
        "phone": "13600000000", "idCard": "110101200006060066", "isCollege": 1,
        "address": "北京市东城区", "degree": 4, "graduationDate": "2023-07-01",
    }).json()
    assert stu["code"] == 1 and stu["data"]["clazzName"] == "冒烟测试就业999期改"
    student_id = stu["data"]["id"]

    assert client.get(f"/students/{student_id}").json()["data"]["no"] == "2024999999"
    assert client.put(f"/students/violation/{student_id}/3.5").json()["code"] == 1
    after = client.get(f"/students/{student_id}").json()["data"]
    assert after["violationCount"] == 1 and after["violationScore"] == 3.5

    assert client.put("/students", json={
        "id": student_id, "name": "冒烟学员改", "no": "2024999999", "clazzId": clazz_id,
        "gender": 1, "phone": "13600000000", "idCard": "110101200006060066",
        "isCollege": 1, "address": "上海市静安区", "degree": 5, "graduationDate": "2023-07-01",
    }).json()["code"] == 1
    after_update = client.get(f"/students/{student_id}").json()["data"]
    assert after_update["violationCount"] == 1 and after_update["address"] == "上海市静安区"

    dup_no = client.post("/students", json={
        "name": "冒烟重复学号", "no": "2024999999", "gender": 1,
        "phone": "13600000001", "idCard": "110101200006060077", "isCollege": 1,
    }).json()
    assert dup_no["code"] == 0

    # ---------- 统计 ----------
    job_data = client.get("/report/empJobData").json()["data"]
    assert len(job_data["jobList"]) == 5 and len(job_data["dataList"]) == 5
    assert len(client.get("/report/empGenderData").json()["data"]) == 2
    count_data = client.get("/report/studentCountData").json()["data"]
    assert len(count_data["clazzList"]) == len(count_data["dataList"])
    assert isinstance(client.get("/report/studentDegreeData").json()["data"], list)

    # ---------- 日志 / 上传 ----------
    logs = client.get("/logs/page", params={"page": 1, "pageSize": 5}).json()["data"]
    assert logs["total"] > 0 and logs["rows"][0]["className"].endswith("Controller")

    uploaded = client.post("/upload", files={"file": ("smoke.png", PNG, "image/png")}).json()
    assert uploaded["code"] == 1 and uploaded["data"].endswith(".png")

    # ---------- 清理 ----------
    assert client.delete(f"/students/{student_id}").json()["code"] == 1
    assert client.delete(f"/clazzs/{clazz_id}").json()["code"] == 1
    assert client.delete(f"/emps/{emp_id}").json()["code"] == 1
    assert client.delete(f"/depts/{dept_id}").json()["code"] == 1
