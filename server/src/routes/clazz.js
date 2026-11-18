'use strict'

const express = require('express')
const { getState, save, nextId } = require('../db')
const { ok, fail } = require('../result')
const { formatNow, text, num, isBlank, pageParams, paginate } = require('../utils')

const router = express.Router()

function findMaster(state, masterId) {
	return state.emps.find((emp) => emp.id === masterId) || null
}

function validate(payload, state, selfId) {
	if (!text(payload.name)) return '班级名称不能为空'
	if (!text(payload.beginDate)) return '开课时间不能为空'
	if (!text(payload.endDate)) return '结课时间不能为空'
	if (!num(payload.subject)) return '学科不能为空'
	if (text(payload.beginDate) > text(payload.endDate)) return '结课时间必须晚于开课时间'
	const duplicated = state.clazzs.some((c) => c.name === text(payload.name) && c.id !== selfId)
	if (duplicated) return `班级「${text(payload.name)}」已存在`
	return ''
}

/** 分页条件查询班级 */
router.get('/', (req, res) => {
	const state = getState()
	const { name, begin, end } = req.query
	const { page, pageSize } = pageParams(req.query)

	const list = state.clazzs.filter((c) =>
		(isBlank(name) || c.name.includes(text(name))) &&
		(isBlank(begin) || c.beginDate >= text(begin)) &&
		(isBlank(end) || c.endDate <= text(end))
	)

	res.json(ok(paginate(list, page, pageSize)))
})

/** 查询全部班级（下拉框用） */
router.get('/list', (req, res) => {
	res.json(ok(getState().clazzs))
})

/** 新增班级 */
router.post('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}

	const error = validate(payload, state, 0)
	if (error) return res.json(fail(error))

	const masterId = num(payload.masterId) || null
	const master = masterId ? findMaster(state, masterId) : null
	if (masterId && !master) return res.json(fail('班主任不存在'))

	const item = {
		id: nextId('clazz'),
		name: text(payload.name),
		room: text(payload.room),
		masterId,
		masterName: master ? master.name : '',
		beginDate: text(payload.beginDate),
		endDate: text(payload.endDate),
		status: text(payload.status) || '未开班',
		subject: num(payload.subject),
		updateTime: formatNow()
	}

	state.clazzs.unshift(item)
	save()
	res.json(ok(item))
})

/** 根据 id 查询班级 */
router.get('/:id', (req, res) => {
	const id = num(req.params.id)
	const item = getState().clazzs.find((c) => c.id === id)
	if (!item) return res.json(fail('班级不存在'))
	res.json(ok(item))
})

/** 修改班级 */
router.put('/', (req, res) => {
	const state = getState()
	const payload = req.body || {}
	const id = num(payload.id)

	const item = state.clazzs.find((c) => c.id === id)
	if (!item) return res.json(fail('班级不存在'))

	const error = validate(payload, state, id)
	if (error) return res.json(fail(error))

	const masterId = num(payload.masterId) || null
	const master = masterId ? findMaster(state, masterId) : null
	if (masterId && !master) return res.json(fail('班主任不存在'))

	const name = text(payload.name)
	item.name = name
	item.room = text(payload.room)
	item.masterId = masterId
	item.masterName = master ? master.name : ''
	item.beginDate = text(payload.beginDate)
	item.endDate = text(payload.endDate)
	item.subject = num(payload.subject)
	if (!isBlank(payload.status)) item.status = text(payload.status)
	item.updateTime = formatNow()

	// 班级改名后，同步学员列表里的班级名称
	state.students.forEach((stu) => {
		if (stu.clazzId === id) stu.clazzName = name
	})

	save()
	res.json(ok(null))
})

/** 删除班级（有学员时不允许删除） */
router.delete('/:id', (req, res) => {
	const state = getState()
	const id = num(req.params.id)
	const index = state.clazzs.findIndex((c) => c.id === id)
	if (index === -1) return res.json(fail('班级不存在'))

	const count = state.students.filter((stu) => stu.clazzId === id).length
	if (count > 0) {
		return res.json(fail(`该班级下还有 ${count} 名学员，请先移除学员后再删除`))
	}

	state.clazzs.splice(index, 1)
	save()
	res.json(ok(null))
})

module.exports = router
