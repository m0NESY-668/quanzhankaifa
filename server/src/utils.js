'use strict'

const pad = (n) => String(n).padStart(2, '0')

/** 当前时间：YYYY-MM-DD HH:mm:ss */
function formatNow(date = new Date()) {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
		`${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 把查询参数转成去掉首尾空格的字符串；undefined/null 返回 '' */
function text(value) {
	if (value === undefined || value === null) return ''
	return String(value).trim()
}

/** 查询参数里的数字；空串/非法值返回 NaN（调用方用 Number.isFinite 判断） */
function num(value) {
	if (value === undefined || value === null || text(value) === '') return NaN
	return Number(value)
}

/** 是否“没有传这个查询条件” */
function isBlank(value) {
	return text(value) === ''
}

/** 解析分页参数，pageSize 上限 200，防止一次拉爆内存 */
function pageParams(query) {
	const page = Math.max(1, Math.floor(num(query.page)) || 1)
	const pageSize = Math.min(200, Math.max(1, Math.floor(num(query.pageSize)) || 10))
	return { page, pageSize }
}

/** 内存分页，返回 { total, rows } */
function paginate(list, page, pageSize) {
	const start = (page - 1) * pageSize
	return { total: list.length, rows: list.slice(start, start + pageSize) }
}

/** 解析 ids：支持 "1,2,3"、"1"、[1,2,3]，返回去重后的数字数组 */
function parseIds(value) {
	const raw = Array.isArray(value) ? value.join(',') : String(value ?? '')
	return [...new Set(
		raw.split(',').map((it) => Number(String(it).trim())).filter((n) => Number.isInteger(n) && n > 0)
	)]
}

/** 只取对象里允许的字段，避免前端把 id / updateTime 等脏字段写进库 */
function pick(source, fields) {
	const target = {}
	if (!source || typeof source !== 'object') return target
	for (const field of fields) {
		if (Object.prototype.hasOwnProperty.call(source, field)) {
			target[field] = source[field]
		}
	}
	return target
}

module.exports = {
	formatNow,
	text,
	num,
	isBlank,
	pageParams,
	paginate,
	parseIds,
	pick
}
