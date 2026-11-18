'use strict'

const express = require('express')
const { getState, save, nextId } = require('../db')
const { ok, fail } = require('../result')
const { formatNow, text, num, isBlank, pageParams, paginate, parseIds } = require('../utils')

const router = express.Router()

const PHONE_RE = /^1[3-9]\d{9}$/
const ID_CARD_RE = /^\d{18}$/

function validate(payload) {
	const name = text(payload.name)
	if (!name) return '姓名不能为空'
	if (name.length < 2 || name.length > 10) return '姓名长度必须在 2 到 10 个字符之间'
	if (text(payload.no).length !== 10) return '学号长度为 10 个字符'
	if (num(payload.gender) !== 1 && num(payload.gender) !== 2) return '请选择性别'
	if (!PHONE_RE.test(text(payload.phone))) return '请输入合法的手机号'
	if (!ID_CARD_RE.test(text(payload.idCard))) return '请输入合法的身份证号'
	if (num(payload.isCollege) !== 0 && num(payload.isCollege) !== 1) return '请选择是否院校学员'
	return ''
}

/** 组装要落库的字段，clazzName 由 clazzId 反查得到 */
function buildFields(payload, state) {
	const clazzId = num(payload.clazzId) || null
	const clazz = clazzId ? state.clazzs.find((c) => c.id === clazzId) : null

	return {
		name: text(payload.name),
		no: text(payload.no),
		clazzId,
		clazzName: clazz ? clazz.name : '',
		gender: num(payload.gender),
		phone: text(payload.phone),
		idCard: text(payload.idCard),
		isCollege: num(payload.isCollege),
		address: text(payload.address),
		degree: num(payload.degree) || null,
		graduationDate: text(payload.graduationDate)
	}
}

/** 分页条件查询学员 */
router.get('/', (req, res) => {
	const state = getState()
	const { name, clazzId, degree } = req.query
	const { page, pageSize } = pageParams(req.query)

	const list = state.students.filter((stu) =>
		(isBlank(name) || stu.name.includes(text(name))) &&
		(isBlank(clazzId) || stu.clazzId === num(clazzId)) &&
		(isBlank(degree) || stu.degree === num(degree))
	)

	res.json(ok(paginate(list, page, pageSize)))
})

/** 新增学员 */
router.post('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}

	const error = validate(payload)
	if (error) return res.json(fail(error))

	const no = text(payload.no)
	if (state.students.some((stu) => stu.no === no)) {
		return res.json(fail(`学号「${no}」已存在`))
	}

	const fields = buildFields(payload, state)
	if (fields.clazzId && !fields.clazzName) return res.json(fail('所属班级不存在'))

	const item = {
		id: nextId('student'),
		...fields,
		violationCount: 0,
		violationScore: 0,
		updateTime: formatNow()
	}
	state.students.unshift(item)
	save()
	res.json(ok(item))
})

/** 违纪处理：扣分并累加违纪次数 */
router.put('/violation/:id/:score', (req, res) => {
	const state = getState()
	const id = num(req.params.id)
	const score = Number(req.params.score)

	const item = state.students.find((stu) => stu.id === id)
	if (!item) return res.json(fail('学员不存在'))
	if (!Number.isFinite(score) || score < 0) return res.json(fail('违纪扣分必须是大于等于 0 的数字'))

	item.violationCount = (item.violationCount || 0) + 1
	item.violationScore = Number(((item.violationScore || 0) + score).toFixed(2))
	item.updateTime = formatNow()
	save()
	res.json(ok(null))
})

/** 根据 id 查询学员 */
router.get('/:id', (req, res) => {
	const id = num(req.params.id)
	const item = getState().students.find((stu) => stu.id === id)
	if (!item) return res.json(fail('学员不存在'))
	res.json(ok(item))
})

/** 修改学员 */
router.put('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}
	const id = num(payload.id)

	const item = state.students.find((stu) => stu.id === id)
	if (!item) return res.json(fail('学员不存在'))

	const error = validate(payload)
	if (error) return res.json(fail(error))

	const no = text(payload.no)
	if (state.students.some((stu) => stu.no === no && stu.id !== id)) {
		return res.json(fail(`学号「${no}」已存在`))
	}

	const fields = buildFields(payload, state)
	if (fields.clazzId && !fields.clazzName) return res.json(fail('所属班级不存在'))

	// 违纪次数/扣分由违纪接口维护，这里不覆盖
	Object.assign(item, fields, { updateTime: formatNow() })
	save()
	res.json(ok(null))
})

/** 删除学员，支持批量：DELETE /students/1,2,3 */
router.delete('/:ids', (req, res) => {
	const state = getState()
	const ids = parseIds(req.params.ids)
	if (ids.length === 0) return res.json(fail('请选择要删除的学员'))

	const before = state.students.length
	state.students = state.students.filter((stu) => !ids.includes(stu.id))
	if (state.students.length === before) return res.json(fail('学员不存在'))

	save()
	res.json(ok(null))
})

module.exports = router
