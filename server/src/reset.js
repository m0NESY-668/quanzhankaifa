'use strict'

/**
 * 重置数据：删除 data/db.json 和 uploads 下的图片。
 * 用法：npm run reset
 */

const fs = require('fs')
const path = require('path')

const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json')
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads')

function removeFile(file) {
	if (fs.existsSync(file)) {
		fs.unlinkSync(file)
		console.log(`[reset] 已删除 ${file}`)
	}
}

removeFile(DATA_FILE)

if (fs.existsSync(UPLOAD_DIR)) {
	for (const name of fs.readdirSync(UPLOAD_DIR)) {
		removeFile(path.join(UPLOAD_DIR, name))
	}
}

console.log('[reset] 数据已重置，下次启动服务会重新写入演示数据')
