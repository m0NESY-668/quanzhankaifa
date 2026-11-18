'use strict'

const fs = require('fs')
const path = require('path')
const express = require('express')
const multer = require('multer')
const { ok, fail } = require('../result')

const router = express.Router()

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads')
const MAX_SIZE = 5 * 1024 * 1024
const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'])

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
	destination: (req, file, cb) => cb(null, UPLOAD_DIR),
	filename: (req, file, cb) => {
		let ext = path.extname(file.originalname || '').toLowerCase()
		if (!ALLOWED_EXT.has(ext)) ext = '.png'
		const random = Math.random().toString(36).slice(2, 8)
		cb(null, `${Date.now()}-${random}${ext}`)
	}
})

const upload = multer({ storage, limits: { fileSize: MAX_SIZE } })

/**
 * 上传头像：前端 uni.uploadFile 的字段名为 file。
 * 返回图片的完整访问地址，前端直接塞进 <image src>。
 */
router.post('/', (req, res) => {
	upload.single('file')(req, res, (err) => {
		if (err) {
			const msg = err.code === 'LIMIT_FILE_SIZE' ? '图片大小不能超过 5MB' : `上传失败：${err.message}`
			return res.json(fail(msg))
		}
		if (!req.file) return res.json(fail('未接收到文件，请使用 file 字段上传'))

		const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
		res.json(ok(url))
	})
})

module.exports = router
