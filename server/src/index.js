'use strict'

const os = require('os')
const path = require('path')
const express = require('express')
const cors = require('cors')

const { load } = require('./db')
const { ok, fail } = require('./result')
const { operationLog } = require('./middleware/operationLog')

const PORT = Number(process.env.PORT) || 3000
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads')

const app = express()

app.disable('x-powered-by')
// 允许 uni-app H5 / 小程序调试时的跨域请求
app.use(cors())
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(operationLog)

// 静态资源：上传的头像
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '1d' }))

// 接口总览（浏览器直接打开根路径即可看到）
app.get('/', (req, res) => {
	res.json(ok({
		name: 'tlaism-server',
		description: 'Tlias 智能学习辅助系统 Express 后端',
		endpoints: [
			'GET    /depts              查询全部部门',
			'POST   /depts              新增部门',
			'GET    /depts/:id          查询部门',
			'PUT    /depts              修改部门',
			'DELETE /depts/:id          删除部门',
			'GET    /clazzs             分页查询班级',
			'GET    /clazzs/list        查询全部班级',
			'POST   /clazzs             新增班级',
			'GET    /clazzs/:id         查询班级',
			'PUT    /clazzs             修改班级',
			'DELETE /clazzs/:id         删除班级',
			'GET    /emps               分页查询员工',
			'GET    /emps/list          查询全部员工',
			'POST   /emps               新增员工',
			'GET    /emps/:id           查询员工',
			'PUT    /emps               修改员工',
			'DELETE /emps/:ids          删除员工（支持 1,2,3）',
			'GET    /students           分页查询学员',
			'POST   /students           新增学员',
			'GET    /students/:id       查询学员',
			'PUT    /students           修改学员',
			'PUT    /students/violation/:id/:score   违纪扣分',
			'DELETE /students/:ids      删除学员（支持 1,2,3）',
			'GET    /logs/page          分页查询操作日志',
			'GET    /report/empJobData          员工职位分布',
			'GET    /report/empGenderData       员工性别分布',
			'GET    /report/studentCountData    班级人数统计',
			'GET    /report/studentDegreeData   学员学历分布',
			'POST   /upload             上传图片（字段名 file）'
		]
	}))
})

app.use('/depts', require('./routes/dept'))
app.use('/clazzs', require('./routes/clazz'))
app.use('/emps', require('./routes/emp'))
app.use('/students', require('./routes/student'))
app.use('/logs', require('./routes/log'))
app.use('/report', require('./routes/report'))
app.use('/upload', require('./routes/upload'))

// 404
app.use((req, res) => {
	res.status(404).json(fail(`接口不存在: ${req.method} ${req.originalUrl}`))
})

// 统一异常处理，避免把堆栈直接抛给前端
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
	console.error('[error]', err)
	const status = err.status || 500
	res.status(status).json(fail(err.expose ? err.message : '服务器内部错误'))
})

/** 列出本机局域网 IPv4，方便真机调试时填地址 */
function lanAddresses() {
	const result = []
	const interfaces = os.networkInterfaces()
	for (const name of Object.keys(interfaces)) {
		for (const net of interfaces[name] || []) {
			if (net.family === 'IPv4' && !net.internal) result.push(net.address)
		}
	}
	return result
}

function start() {
	load()

	const server = app.listen(PORT, () => {
		const lines = [
			'',
			'  Tlias Express 后端已启动',
			`  本机访问：  http://localhost:${PORT}`,
			...lanAddresses().map((ip) => `  局域网访问：http://${ip}:${PORT}`),
			'',
			'  前端请在 utils/request.js 中确认：',
			`    BASE_URL = 'http://localhost:${PORT}'`,
			'    USE_MOCK = false',
			''
		]
		console.log(lines.join('\n'))
	})

	server.on('error', (err) => {
		if (err.code === 'EADDRINUSE') {
			console.error(`[启动失败] 端口 ${PORT} 已被占用，可以换端口启动：PORT=3001 npm start`)
			process.exit(1)
		}
		throw err
	})

	const shutdown = () => {
		console.log('\n[server] 正在关闭…')
		server.close(() => process.exit(0))
		setTimeout(() => process.exit(0), 3000).unref()
	}
	process.on('SIGINT', shutdown)
	process.on('SIGTERM', shutdown)

	return server
}

if (require.main === module) start()

module.exports = { app, start }
