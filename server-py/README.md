# Tlias 智能学习辅助系统 —— FastAPI 后端

原项目的后端是 Express（`server/` 目录）。这里用 FastAPI 重写了一份，**接口路径、请求参数、
响应结构完全一致**，前端只需要把 `utils/request.js` 里的 `BASE_URL` 改成新端口即可。

两套后端可以同时存在，互不影响：

| | 目录 | 端口 | 启动方式 |
| --- | --- | --- | --- |
| Express（旧） | `server/` | 3000 | `npm start` |
| FastAPI（新） | `server-py/` | 8000 | `uvicorn app.main:app --reload` |

## 快速开始

```bash
cd server-py
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

启动后：

- 接口总览 <http://localhost:8000/>
- 交互式文档 <http://localhost:8000/docs>（FastAPI 自带，可在线调试）
- 数据文件 `data/db.json` 首次启动时自动生成演示数据

> `--host 0.0.0.0` 不能省：uvicorn 默认只监听 127.0.0.1，真机调试时手机连不上。

## 前端接入

`utils/request.js`：

```js
export const BASE_URL = 'http://localhost:8000'
export const USE_MOCK = false
```

真机调试把 `localhost` 换成电脑的局域网 IP（启动日志里会打印）。

## 目录结构

```
server-py/
├── app/
│   ├── main.py        # 入口：CORS、异常处理、挂路由、静态目录
│   ├── config.py      # 路径与上传限制
│   ├── store.py       # JSON 持久化 + 线程锁
│   ├── seed.py        # 演示数据
│   ├── result.py      # ok() / fail()
│   ├── utils.py       # 分页、数字解析、ids 解析
│   ├── operlog.py     # 操作日志（自定义 APIRoute）
│   └── routers/       # 部门、班级、员工、学员、日志、统计、上传
├── tests/test_smoke.py
├── reset.py           # 重置演示数据
└── requirements.txt
```

## 约定（与原后端一致，前端不要改）

1. 所有响应都是 `{code, msg, data}`：`code=1` 成功，`code=0` 失败。
2. 业务错误（重名、参数不合法）返回 **HTTP 200 + code=0**，不是 4xx/5xx。
   只有"接口不存在"返回 404（响应体仍是 `{code:0, msg}`）。
3. 分页统一返回 `{total, rows}`，参数为 `page` / `pageSize`（上限 200）。
4. 冗余字段由后端维护：`deptName`（员工）、`masterName`（班级）、`clazzName`（学员）。
5. 上传字段名固定为 `file`，返回图片的完整 URL 字符串。

## 数据与测试

```bash
python reset.py            # 重置为种子数据（重置后重启服务）
python -m pytest -q        # 接口回归测试，数据写临时目录，不影响真实数据
```

真实服务的冒烟测试复用 Express 那套脚本（一行都不用改）：

```bash
# 先启动 FastAPI（8000 端口）
cd server/test
set SMOKE_BASE=http://localhost:8000 && npm run smoke
```

## 与 Express 版的实现差异

| | Express | FastAPI |
| --- | --- | --- |
| 路由 | `express.Router()` | `APIRouter(prefix=...)` |
| 参数校验 | 手写 if 判断 | 同样手写（保证错误文案一字不差） |
| 操作日志 | 包装 `res.json` | 自定义 `APIRoute` 读取响应体 |
| 持久化 | 同步写文件 | 同步写文件 + `threading.Lock`（路由用普通 `def`，跑在线程池） |
| 接口文档 | 无 | `/docs` 自动生成 |
