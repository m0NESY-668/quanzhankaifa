# tlaism-server（Express 后端）

给 `tlaism` 这个 uni-app 前端配套的轻量后端。接口路径、字段名、响应结构（`{ code, msg, data }`）都与前端原来 `utils/mock.js` 里的假数据完全一致，所以前端只需要把 `USE_MOCK` 关掉、改一下 `BASE_URL` 就能直接连上。

数据存在本地 JSON 文件里（`server/data/db.json`），首次启动自动写入演示数据，不需要装数据库。

## 环境要求

- Node.js >= 16（推荐 18/20/22）
- 不需要 MySQL / Redis

## 快速开始

```bash
cd server
npm install     # 首次运行
npm start       # 启动服务，默认 http://localhost:3000
```

开发时想改完代码自动重启：

```bash
npm run dev     # 使用 node --watch
```

换端口（默认被占用时）：

```bash
# Windows PowerShell
$env:PORT=3001; npm start
# macOS / Linux
PORT=3001 npm start
```

启动成功会打印本机地址和局域网地址，方便手机调试。

## 前端怎么接

打开 `utils/request.js`，确认这两行：

```js
export const BASE_URL = 'http://localhost:3000'
const USE_MOCK = false
```

- **H5 调试**：直接用 `localhost` 就行。
- **真机 / App / 小程序调试**：把地址改成电脑的局域网 IP（如 `http://192.168.1.10:3000`），并保证手机和电脑在同一个 Wi-Fi。
- **微信小程序**：开发者工具里勾选「不校验合法域名」，否则 http 请求会被拦截。

改完重新编译运行前端即可。`server` 目录不参与 uni-app 编译，HBuilderX 会忽略它。

## 目录结构

```
server/
├── package.json
├── data/                 # 运行时生成：db.json 数据文件
├── uploads/              # 运行时生成：上传的头像图片
├── src/
│   ├── index.js          # 入口：中间件、路由挂载、启动
│   ├── db.js             # JSON 文件读写 + 自增主键
│   ├── seed.js           # 首次启动的演示数据
│   ├── result.js         # 统一响应 { code, msg, data }
│   ├── constants.js      # 职位 / 学历 / 学科字典
│   ├── utils.js          # 分页、参数解析等工具
│   ├── middleware/
│   │   └── operationLog.js   # 写操作自动记录日志（对应日志管理页）
│   └── routes/
│       ├── dept.js       # 部门
│       ├── clazz.js      # 班级
│       ├── emp.js        # 员工
│       ├── student.js    # 学员
│       ├── log.js        # 操作日志
│       ├── report.js     # 统计图表
│       └── upload.js     # 图片上传
└── test/
    └── smoke.js          # 接口冒烟测试（40 个断言）
```

## 接口清单

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/depts` | 查询全部部门 |
| POST | `/depts` | 新增部门 |
| GET | `/depts/:id` | 查询部门 |
| PUT | `/depts` | 修改部门 |
| DELETE | `/depts/:id` | 删除部门 |
| GET | `/clazzs?begin&end&name&page&pageSize` | 分页条件查询班级 |
| GET | `/clazzs/list` | 查询全部班级（下拉框） |
| POST | `/clazzs` | 新增班级 |
| GET | `/clazzs/:id` | 查询班级 |
| PUT | `/clazzs` | 修改班级 |
| DELETE | `/clazzs/:id` | 删除班级 |
| GET | `/emps?name&gender&begin&end&page&pageSize` | 分页条件查询员工 |
| GET | `/emps/list` | 查询全部员工（班主任下拉框） |
| POST | `/emps` | 新增员工（含工作经历） |
| GET | `/emps/:id` | 查询员工 |
| PUT | `/emps` | 修改员工 |
| DELETE | `/emps/:ids` | 删除员工，支持 `1,2,3` |
| GET | `/students?clazzId&degree&name&page&pageSize` | 分页条件查询学员 |
| POST | `/students` | 新增学员 |
| GET | `/students/:id` | 查询学员 |
| PUT | `/students` | 修改学员 |
| PUT | `/students/violation/:id/:score` | 违纪处理（次数 +1、扣分累加） |
| DELETE | `/students/:ids` | 删除学员，支持 `1,2,3` |
| GET | `/logs/page?page&pageSize` | 分页查询操作日志 |
| GET | `/report/empJobData` | 员工职位分布 |
| GET | `/report/empGenderData` | 员工性别分布 |
| GET | `/report/studentCountData` | 班级人数统计 |
| GET | `/report/studentDegreeData` | 学员学历分布 |
| POST | `/upload` | 上传图片，字段名 `file`，返回图片地址 |
| GET | `/uploads/:file` | 访问已上传的图片 |

浏览器直接打开 `http://localhost:3000` 也能看到全部接口列表。

## 数据与重置

- 数据文件：`server/data/db.json`，改完后直接重启服务会重新读取。
- 上传的图片：`server/uploads/`。
- 想回到初始演示数据：

```bash
npm run reset   # 删除 db.json 和上传的图片
npm start       # 重新生成演示数据
```

## 业务规则

- 部门名称、班级名称、员工用户名、学员学号不允许重复。
- 部门下还有员工时不允许删除；班级下还有学员时不允许删除；仍是班主任的员工不允许删除。
- 删除部门 / 员工 / 班级的名称变更会同步更新关联记录里的冗余字段（`deptName`、`masterName`、`clazzName`）。
- 所有写操作（POST / PUT / DELETE）会自动写一条操作日志，日志管理页能看到，最多保留 500 条。
- 统计接口的数据是从当前库里的真实数据实时聚合的，不是写死的。

## 测试

```bash
npm start           # 先启动服务
npm run smoke       # 另开一个终端，跑 40 个接口断言（会清理自己造的数据）
```

## 常见问题

**端口被占用**

```
[启动失败] 端口 3000 已被占用
```

用 `PORT=3001 npm start` 换端口，同时把前端 `BASE_URL` 改成 `http://localhost:3001`。

**前端请求报“网络请求失败”**

1. 后端是否启动、地址端口是否对得上；
2. 真机调试时 `localhost` 指向的是手机自己，必须换成电脑的局域网 IP；
3. 检查电脑防火墙是否放行了该端口。

**想继续用假数据**

把 `utils/request.js` 里的 `USE_MOCK` 改回 `true`，就仍然走 `utils/mock.js`，不依赖后端。
