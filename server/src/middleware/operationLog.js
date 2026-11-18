'use strict'

const { getState, nextId, save } = require('../db')
const { formatNow } = require('../utils')

const WRITE_METHODS = new Set(['POST', 'PUT', 'DELETE', 'PATCH'])

/** 路径首段 → 原 Java 后端的 Controller 名 */
const CONTROLLERS = {
	depts: 'Dept',
	clazzs: 'Clazz',
	emps: 'Emp',
	students: 'Student',
	logs: 'Log',
	report: 'Report',
	upload: 'Upload'
}

const MAX_LOGS = 500
const MAX_TEXT = 500

function controllerOf(pathname) {
	const first = pathname.split('/').filter(Boolean)[0] || 'unknown'
	const name = CONTROLLERS[first] ||
		first.charAt(0).toUpperCase() + first.slice(1)
	return `com.itheima.controller.${name}Controller`
}

function methodOf(method, pathname) {
	const segs = pathname.split('/').filter(Boolean)
	if (segs[0] === 'report') return segs[1] || 'report'
	if (method === 'POST') return 'save'
	if (method === 'PUT') return segs.includes('violation') ? 'violation' : 'update'
	if (method === 'DELETE') return 'delete'
	if (segs[1] === 'page') return 'page'
	if (segs[1] === 'list') return 'list'
	if (segs.length > 1) return 'getById'
	return 'list'
}

function stringifyParams(req) {
	let raw
	if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
		try {
			raw = JSON.stringify(req.body)
		} catch (err) {
			raw = '[无法序列化的参数]'
		}
	} else {
		raw = req.originalUrl
	}
	return raw.length > MAX_TEXT ? `${raw.slice(0, MAX_TEXT)}...` : raw
}

/**
 * 操作日志：只记录写操作（POST/PUT/DELETE/PATCH），模拟原项目的 AOP 日志。
 * 请求结束后异步落库，不影响响应速度。
 */
function operationLog(req, res, next) {
	if (!WRITE_METHODS.has(req.method)) return next()

	// 注意：请求进到子路由后 req.url / req.path 会被改写成挂载点内的相对路径，
	// 所以要在进入路由前把完整路径存下来
	const pathname = req.originalUrl.split('?')[0]
	const startedAt = process.hrtime.bigint()
	const originalJson = res.json.bind(res)
	let responseBody = null

	res.json = (body) => {
		responseBody = body
		return originalJson(body)
	}

	res.on('finish', () => {
		// 404 / 500 之类的异常请求不记业务日志
		if (res.statusCode >= 400) return
		try {
			const cost = Number((process.hrtime.bigint() - startedAt) / 1000000n)
			const body = responseBody || {}
			const state = getState()
			state.logs.unshift({
				id: nextId('log'),
				operateEmpName: 'admin',
				operateTime: formatNow(),
				className: controllerOf(pathname),
				methodName: methodOf(req.method, pathname),
				costTime: cost > 0 ? cost : 1,
				methodParams: stringifyParams(req),
				returnValue: `Result(code=${body.code ?? '-'}, msg=${body.msg ?? '-'})`
			})
			if (state.logs.length > MAX_LOGS) state.logs.length = MAX_LOGS
			save()
		} catch (err) {
			console.warn('[log] 写入操作日志失败：', err.message)
		}
	})

	next()
}

module.exports = { operationLog }
