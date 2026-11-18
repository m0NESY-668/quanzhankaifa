'use strict'

const fs = require('fs')
const path = require('path')
const { createSeedData } = require('./seed')

const DATA_DIR = path.join(__dirname, '..', 'data')
const DATA_FILE = path.join(DATA_DIR, 'db.json')

/** 表名 → 主键自增序号名 */
const TABLES = {
	dept: 'depts',
	emp: 'emps',
	clazz: 'clazzs',
	student: 'students',
	log: 'logs'
}

let state = null

function normalize(target) {
	if (!target || typeof target !== 'object') target = createSeedData()
	if (!target.seq || typeof target.seq !== 'object') target.seq = {}
	for (const [key, table] of Object.entries(TABLES)) {
		if (!Array.isArray(target[table])) target[table] = []
		const maxId = target[table].reduce((max, item) => Math.max(max, Number(item && item.id) || 0), 0)
		const current = Number(target.seq[key]) || 0
		if (current < maxId) target.seq[key] = maxId
	}
	return target
}

/** 读取数据文件；文件不存在/损坏时用种子数据重建 */
function load() {
	if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

	let fromFile = null
	if (fs.existsSync(DATA_FILE)) {
		try {
			fromFile = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
		} catch (err) {
			console.warn(`[db] 数据文件损坏，已重新初始化：${err.message}`)
		}
	}

	const firstRun = !fromFile
	state = normalize(fromFile || createSeedData())
	save()
	if (firstRun) console.log(`[db] 已初始化演示数据：${DATA_FILE}`)
	return state
}

/** 同步落盘，数据量小（几百条），简单可靠 */
function save() {
	if (!state) return
	if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
	fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, '\t'), 'utf8')
}

function getState() {
	if (!state) load()
	return state
}

/** 生成自增主键 */
function nextId(key) {
	const target = getState()
	if (!state.seq) state.seq = {}
	state.seq[key] = (Number(state.seq[key]) || 0) + 1
	save()
	return state.seq[key]
}

module.exports = { load, save, getState, nextId, DATA_FILE, DATA_DIR }
