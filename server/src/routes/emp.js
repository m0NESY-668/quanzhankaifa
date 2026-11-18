'use strict'

const express = require('express')
const { getState, save, nextId } = require('../db')
const { ok, fail } = require('../result')
const { formatNow, text, num, isBlank, pageParams, paginate, parseIds } = require('../utils')

const router = express.Router()

const PHONE_RE = /^1[3-9]\d{9}$/

/** 把前端传来的工作经历清洗成统一结构 */
function normalizeExprList(list) {
	if (!Array.isArray(list)) return []
	return list
		.filter((it) => it && (text(it.company) || text(it.job) || text(it.begin) || text(it.end)))
		.map((it) => ({
			begin: text(it.begin),
			end: text(it.end),
			company: text(it.company),
			job: text(it.job)
		}))
}

function validate(payload) {
	const username = text(payload.username)
	const name = text(payload.name)
	if (!username) return '用户名不能为空'
	if (username.length < 2 || username.length > 20) return '用户名长度必须在 2 到 20 个字符之间'
	if (!name) return '姓名不能为空'
	if (name.length < 2 || name.length > 10) return '姓名长度必须在 2 到 10 个字符之间'
	if (num(payload.gender) !== 1 && num(payload.gender) !== 2) return '请选择性别'
	if (!PHONE_RE.test(text(payload.phone))) return '请输入合法的手机号'
	if (!isBlank(payload.salary) && !Number.isFinite(num(payload.salary))) return '薪资必须是数字'
	return ''
}

/** 组装要落库的字段（白名单，避免前端脏字段进库） */
function buildFields(payload, state) {
	const deptId = num(payload.deptId) || null
	const dept = deptId ? state.depts.find((d) => d.id === deptId) : null

	return {
		username: text(payload.username),
		name: text(payload.name),
		gender: num(payload.gender),
		phone: text(payload.phone),
		job: num(payload.job) || null,
		salary: isBlank(payload.salary) ? null : num(payload.salary),
		deptId,
		deptName: dept ? dept.name : '',
		entryDate: text(payload.entryDate),
		image: text(payload.image),
		exprList: normalizeExprList(payload.exprList)
	}
}

/** 分页条件查询员工 */
router.get('/', (req, res) => {
	const state = getState()
	const { name, gender, begin, end } = req.query
	const { page, pageSize } = pageParams(req.query)

	const list = state.emps.filter((emp) =>
		(isBlank(name) || emp.name.includes(text(name))) &&
		(isBlank(gender) || emp.gender === num(gender)) &&
		(isBlank(begin) || (emp.entryDate && emp.entryDate >= text(begin))) &&
		(isBlank(end) || (emp.entryDate && emp.entryDate <= text(end)))
	)

	res.json(ok(paginate(list, page, pageSize)))
})

/** 查询全部员工（班主任下拉框用） */
router.get('/list', (req, res) => {
	res.json(ok(getState().emps))
})

/** 新增员工 */
router.post('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}

	const error = validate(payload)
	if (error) return res.json(fail(error))

	const username = text(payload.username)
	if (state.emps.some((emp) => emp.username === username)) {
		return res.json(fail(`用户名「${username}」已存在`))
	}

	const fields = buildFields(payload, state)
	if (fields.deptId && !fields.deptName) return res.json(fail('所属部门不存在'))

	const item = { id: nextId('emp'), ...fields, updateTime: formatNow() }
	state.emps.unshift(item)
	save()
	res.json(ok(item))
})

/** 根据 id 查询员工 */
router.get('/:id', (req, res) => {
	const id = num(req.params.id)
	const item = getState().emps.find((emp) => emp.id === id)
	if (!item) return res.json(fail('员工不存在'))
	res.json(ok(item))
})

/** 修改员工 */
router.put('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}
	const id = num(payload.id)

	const item = state.emps.find((emp) => emp.id === id)
	if (!item) return res.json(fail('员工不存在'))

	const error = validate(payload)
	if (error) return res.json(fail(error))

	const username = text(payload.username)
	if (state.emps.some((emp) => emp.username === username && emp.id !== id)) {
		return res.json(fail(`用户名「${username}」已存在`))
	}

	const fields = buildFields(payload, state)
	if (fields.deptId && !fields.deptName) return res.json(fail('所属部门不存在'))

	Object.assign(item, fields, { updateTime: formatNow() })

	// 员工改名后，同步班级里记录的班主任姓名
	state.clazzs.forEach((clazz) => {
		if (clazz.masterId === id) clazz.masterName = item.name
	})

	save()
	res.json(ok(null))
})

/** 删除员工，支持批量：DELETE /emps/1,2,3 */
router.delete('/:ids', (req, res) => {
	const state = getState()
	const ids = parseIds(req.params.ids)
	if (ids.length === 0) return res.json(fail('请选择要删除的员工'))

	const used = state.clazzs.filter((c) => ids.includes(c.masterId))
	if (used.length > 0) {
		const names = used.map((c) => c.name).join('、')
		return res.json(fail(`员工是班级「${names}」的班主任，请先更换班主任`))
	}

	let removed = 0
	state.emps = state.emps.filter((emp) => {
		if (ids.includes(emp.id)) {
			removed += 1
			return false
		}
		return true
	})
	if (removed === 0) return res.json(fail('员工不存在'))

	save()
	res.json(ok(null))
})

module.exports = router
