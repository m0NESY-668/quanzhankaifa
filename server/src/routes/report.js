'use strict'

const express = require('express')
const { getState } = require('../db')
const { ok } = require('../result')
const { JOBS, DEGREES } = require('../constants')

const router = express.Router()

/** 员工职位分布（柱状图） */
router.get('/empJobData', (req, res) => {
	const state = getState()
	const jobList = []
	const dataList = []

	// 只统计有效职位 1~5，“其他”不参与统计
	for (const code of [1, 2, 3, 4, 5]) {
		jobList.push(JOBS[code])
		dataList.push(state.emps.filter((emp) => emp.job === code).length)
	}

	res.json(ok({ jobList, dataList }))
})

/** 员工性别分布（环形图） */
router.get('/empGenderData', (req, res) => {
	const state = getState()
	const male = state.emps.filter((emp) => emp.gender === 1).length
	const female = state.emps.filter((emp) => emp.gender === 2).length

	res.json(ok([
		{ name: '男', value: male },
		{ name: '女', value: female }
	]))
})

/** 班级人数统计（柱状图） */
router.get('/studentCountData', (req, res) => {
	const state = getState()
	const clazzList = state.clazzs.map((clazz) => clazz.name)
	const dataList = state.clazzs.map((clazz) =>
		state.students.filter((stu) => stu.clazzId === clazz.id).length
	)

	res.json(ok({ clazzList, dataList }))
})

/** 学员学历分布（环形图），只返回人数大于 0 的学历 */
router.get('/studentDegreeData', (req, res) => {
	const state = getState()
	const data = []

	for (const code of [1, 2, 3, 4, 5, 6]) {
		const value = state.students.filter((stu) => stu.degree === code).length
		if (value > 0) data.push({ name: DEGREES[code], value })
	}

	res.json(ok(data))
})

module.exports = router
