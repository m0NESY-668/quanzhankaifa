'use strict'

const express = require('express')
const { getState, save, nextId } = require('../db')
const { ok, fail } = require('../result')
const { formatNow, text, num } = require('../utils')

const router = express.Router()

const NAME_MIN = 2
const NAME_MAX = 10

function checkName(name) {
	if (!name) return '部门名称不能为空'
	if (name.length < NAME_MIN || name.length > NAME_MAX) {
		return `部门名称长度必须在 ${NAME_MIN} 到 ${NAME_MAX} 个字符之间`
	}
	return ''
}

/** 查询全部部门 */
router.get('/', (req, res) => {
	res.json(ok(getState().depts))
})

/** 新增部门 */
router.post('/', (req, res) => {
	const state = getState()
	const name = text(req.body.name)

	const error = checkName(name)
	if (error) return res.json(fail(error))
	if (state.depts.some((d) => d.name === name)) {
		return res.json(fail(`部门「${name}」已存在`))
	}

	const item = { id: nextId('dept'), name, updateTime: formatNow() }
	state.depts.unshift(item)
	save()
	res.json(ok(item))
})

/** 根据 id 查询部门 */
router.get('/:id', (req, res) => {
	const id = num(req.params.id)
	const item = getState().depts.find((d) => d.id === id)
	if (!item) return res.json(fail('部门不存在'))
	res.json(ok(item))
})

/** 修改部门 */
router.put('/', (req, res) => {
	const state = getState()
	const id = num(req.body.id)
	const name = text(req.body.name)

	const item = state.depts.find((d) => d.id === id)
	if (!item) return res.json(fail('部门不存在'))

	const error = checkName(name)
	if (error) return res.json(fail(error))
	if (state.depts.some((d) => d.name === name && d.id !== id)) {
		return res.json(fail(`部门「${name}」已存在`))
	}

	item.name = name
	item.updateTime = formatNow()
	// 部门改名后，同步员工列表里的部门名称
	state.emps.forEach((emp) => {
		if (emp.deptId === id) emp.deptName = name
	})
	save()
	res.json(ok(null))
})

/** 删除部门（有员工时不允许删除，避免出现悬挂数据） */
router.delete('/:id', (req, res) => {
	const state = getState()
	const id = num(req.params.id)
	const index = state.depts.findIndex((d) => d.id === id)
	if (index === -1) return res.json(fail('部门不存在'))

	const count = state.emps.filter((emp) => emp.deptId === id).length
	if (count > 0) {
		return res.json(fail(`该部门下还有 ${count} 名员工，请先调整员工所属部门`))
	}

	state.depts.splice(index, 1)
	save()
	res.json(ok(null))
})

module.exports = router
