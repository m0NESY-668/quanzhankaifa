'use strict'

/**
 * 统一响应结构，与前端（以及原 Java 后端）保持一致：
 *   { code: 1, msg: 'success', data: ... }   成功
 *   { code: 0, msg: 'xxx', data: null }      失败
 */

function ok(data = null, msg = 'success') {
	return { code: 1, msg, data }
}

function fail(msg = '操作失败') {
	return { code: 0, msg, data: null }
}

module.exports = { ok, fail }
