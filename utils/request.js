import { mockRequest, mockUpload } from './mock'

// ====== 后端服务地址 ======
// 本地 Express 后端（server 目录，启动方式见 server/README.md）
// H5 调试直接用 localhost；真机 / 小程序调试改成电脑的局域网 IP，如 http://192.168.1.10:3000
export const BASE_URL = 'http://localhost:3000'

// true  = 使用 utils/mock.js 里的内存假数据（不启动后端也能跑）
// false = 请求 server 目录下的 Express 后端
const USE_MOCK = false

export function request(options) {
	if (USE_MOCK) {
		return mockRequest(options)
	}
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + options.url,
			method: options.method || 'GET',
			data: options.data || {},
			header: {
				'Content-Type': 'application/json',
				...(options.header || {})
			},
			success: (res) => {
				if (res.statusCode === 200) {
					resolve(res.data)
				} else {
					uni.showToast({ title: '服务异常(' + res.statusCode + ')', icon: 'none' })
					reject(res)
				}
			},
			fail: (err) => {
				uni.showToast({ title: '网络请求失败', icon: 'none' })
				reject(err)
			}
		})
	})
}

export function uploadFile(filePath) {
	if (USE_MOCK) {
		return mockUpload(filePath)
	}
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: BASE_URL + '/upload',
			filePath: filePath,
			name: 'file',
			success: (res) => {
				try {
					resolve(JSON.parse(res.data))
				} catch (e) {
					reject(e)
				}
			},
			fail: (err) => {
				uni.showToast({ title: '上传失败', icon: 'none' })
				reject(err)
			}
		})
	})
}
