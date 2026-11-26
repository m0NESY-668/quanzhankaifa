"""首次启动（或数据文件损坏）时写入的演示数据。

结构与前端 utils/mock.js 保持一致，字段名不能随便改。
"""


def create_seed_data() -> dict:
    return {
        "seq": {"dept": 3, "emp": 6, "clazz": 4, "student": 5, "log": 5},
        "depts": [
            {"id": 1, "name": "教研部", "updateTime": "2024-01-01 09:00:00"},
            {"id": 2, "name": "学工部", "updateTime": "2024-01-02 09:00:00"},
            {"id": 3, "name": "咨询部", "updateTime": "2024-01-03 09:00:00"},
        ],
        "emps": [
            {
                "id": 1, "username": "zhangsan", "name": "张三", "gender": 1,
                "phone": "13800000001", "job": 1, "salary": 15000, "deptId": 1,
                "deptName": "教研部", "entryDate": "2020-01-01", "image": "",
                "updateTime": "2024-01-01 09:00:00",
                "exprList": [
                    {"begin": "2018-01-01", "end": "2020-01-01",
                     "company": "北京科技有限公司", "job": "讲师"}
                ],
            },
            {
                "id": 2, "username": "lisi", "name": "李四", "gender": 1,
                "phone": "13800000002", "job": 2, "salary": 13000, "deptId": 1,
                "deptName": "教研部", "entryDate": "2021-03-01", "image": "",
                "updateTime": "2024-01-02 09:00:00", "exprList": [],
            },
            {
                "id": 3, "username": "wangwu", "name": "王五", "gender": 1,
                "phone": "13800000003", "job": 3, "salary": 14000, "deptId": 2,
                "deptName": "学工部", "entryDate": "2019-06-01", "image": "",
                "updateTime": "2024-01-03 09:00:00", "exprList": [],
            },
            {
                "id": 4, "username": "zhaoliu", "name": "赵六", "gender": 2,
                "phone": "13800000004", "job": 2, "salary": 12000, "deptId": 1,
                "deptName": "教研部", "entryDate": "2022-02-01", "image": "",
                "updateTime": "2024-01-04 09:00:00", "exprList": [],
            },
            {
                "id": 5, "username": "qianqi", "name": "钱七", "gender": 2,
                "phone": "13800000005", "job": 4, "salary": 18000, "deptId": 1,
                "deptName": "教研部", "entryDate": "2018-09-01", "image": "",
                "updateTime": "2024-01-05 09:00:00", "exprList": [],
            },
            {
                "id": 6, "username": "sunba", "name": "孙八", "gender": 1,
                "phone": "13800000006", "job": 5, "salary": 11000, "deptId": 3,
                "deptName": "咨询部", "entryDate": "2023-05-01", "image": "",
                "updateTime": "2024-01-06 09:00:00", "exprList": [],
            },
        ],
        "clazzs": [
            {
                "id": 1, "name": "JavaEE就业163期", "room": "301教室", "masterId": 1,
                "masterName": "张三", "beginDate": "2024-03-01", "endDate": "2024-09-01",
                "status": "已开班", "subject": 1, "updateTime": "2024-03-01 10:00:00",
            },
            {
                "id": 2, "name": "前端就业164期", "room": "302教室", "masterId": 2,
                "masterName": "李四", "beginDate": "2024-04-01", "endDate": "2024-10-01",
                "status": "未开班", "subject": 2, "updateTime": "2024-04-01 10:00:00",
            },
            {
                "id": 3, "name": "大数据就业165期", "room": "303教室", "masterId": 3,
                "masterName": "王五", "beginDate": "2024-05-01", "endDate": "2024-11-01",
                "status": "已开班", "subject": 3, "updateTime": "2024-05-01 10:00:00",
            },
            {
                "id": 4, "name": "Python就业166期", "room": "304教室", "masterId": 4,
                "masterName": "赵六", "beginDate": "2024-06-01", "endDate": "2024-12-01",
                "status": "未开班", "subject": 4, "updateTime": "2024-06-01 10:00:00",
            },
        ],
        "students": [
            {
                "id": 1, "name": "陈一", "no": "2024000001", "clazzId": 1,
                "clazzName": "JavaEE就业163期", "gender": 1, "phone": "13900000001",
                "idCard": "110101200001010011", "isCollege": 1, "address": "北京市海淀区",
                "degree": 4, "graduationDate": "2023-07-01", "violationCount": 0,
                "violationScore": 0, "updateTime": "2024-03-02 10:00:00",
            },
            {
                "id": 2, "name": "林二", "no": "2024000002", "clazzId": 2,
                "clazzName": "前端就业164期", "gender": 2, "phone": "13900000002",
                "idCard": "110101200002020022", "isCollege": 0, "address": "上海市浦东新区",
                "degree": 3, "graduationDate": "2022-07-01", "violationCount": 1,
                "violationScore": 2, "updateTime": "2024-04-02 10:00:00",
            },
            {
                "id": 3, "name": "黄三", "no": "2024000003", "clazzId": 3,
                "clazzName": "大数据就业165期", "gender": 1, "phone": "13900000003",
                "idCard": "110101200003030033", "isCollege": 1, "address": "广州市天河区",
                "degree": 5, "graduationDate": "2021-07-01", "violationCount": 0,
                "violationScore": 0, "updateTime": "2024-05-02 10:00:00",
            },
            {
                "id": 4, "name": "周四", "no": "2024000004", "clazzId": 1,
                "clazzName": "JavaEE就业163期", "gender": 2, "phone": "13900000004",
                "idCard": "110101200004040044", "isCollege": 1, "address": "深圳市南山区",
                "degree": 4, "graduationDate": "2023-07-01", "violationCount": 2,
                "violationScore": 5, "updateTime": "2024-03-03 10:00:00",
            },
            {
                "id": 5, "name": "吴五", "no": "2024000005", "clazzId": 4,
                "clazzName": "Python就业166期", "gender": 1, "phone": "13900000005",
                "idCard": "110101200005050055", "isCollege": 0, "address": "杭州市西湖区",
                "degree": 2, "graduationDate": "2020-07-01", "violationCount": 0,
                "violationScore": 0, "updateTime": "2024-06-02 10:00:00",
            },
        ],
        "logs": [
            {
                "id": 5, "operateEmpName": "钱七", "operateTime": "2024-01-05 16:45:00",
                "className": "com.itheima.controller.ReportController",
                "methodName": "empJobData", "costTime": 19, "methodParams": "{}",
                "returnValue": "Result(code=1, msg=success)",
            },
            {
                "id": 4, "operateEmpName": "赵六", "operateTime": "2024-01-04 14:05:00",
                "className": "com.itheima.controller.StudentController",
                "methodName": "delete", "costTime": 27, "methodParams": "[1,2]",
                "returnValue": "Result(code=1, msg=success)",
            },
            {
                "id": 3, "operateEmpName": "王五", "operateTime": "2024-01-03 09:30:00",
                "className": "com.itheima.controller.ClazzController",
                "methodName": "save", "costTime": 58,
                "methodParams": '{"name":"JavaEE就业163期"}',
                "returnValue": "Result(code=1, msg=success)",
            },
            {
                "id": 2, "operateEmpName": "李四", "operateTime": "2024-01-02 11:20:00",
                "className": "com.itheima.controller.EmpController",
                "methodName": "page", "costTime": 42,
                "methodParams": '{"page":1,"pageSize":10}',
                "returnValue": "Result(code=1, msg=success)",
            },
            {
                "id": 1, "operateEmpName": "张三", "operateTime": "2024-01-01 10:00:00",
                "className": "com.itheima.controller.DeptController",
                "methodName": "list", "costTime": 35, "methodParams": "{}",
                "returnValue": "Result(code=1, msg=success)",
            },
        ],
    }
