'use strict'

const express = require('express')
const { getState } = require('../db')
const { ok } = require('../result')
const { pageParams, paginate } = require('../utils')

const router = express.Router()

/** 分页查询操作日志（新的在前） */
router.get('/page', (req, res) => {
	const state = getState()
	const { page, pageSize } = pageParams(req.query)
	const list = [...state.logs].sort((a, b) => (a.operateTime < b.operateTime ? 1 : -1))

	res.json(ok(paginate(list, page, pageSize)))
})

module.exports = router
