import { request } from '@/utils/request'

export function queryPageApi(begin, end, name, page, pageSize) {
	return request({
		url: '/clazzs',
		method: 'GET',
		data: { begin, end, name, page, pageSize }
	})
}

export function queryAllApi() {
	return request({ url: '/clazzs/list', method: 'GET' })
}

export function addApi(data) {
	return request({ url: '/clazzs', method: 'POST', data })
}

export function queryInfoApi(id) {
	return request({ url: `/clazzs/${id}`, method: 'GET' })
}

export function updateApi(data) {
	return request({ url: '/clazzs', method: 'PUT', data })
}

export function deleteApi(id) {
	return request({ url: `/clazzs/${id}`, method: 'DELETE' })
}
