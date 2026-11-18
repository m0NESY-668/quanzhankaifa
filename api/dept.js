import { request } from '@/utils/request'

export function queryAllApi() {
	return request({ url: '/depts', method: 'GET' })
}

export function addDeptApi(data) {
	return request({ url: '/depts', method: 'POST', data })
}

export function queryInfoApi(id) {
	return request({ url: `/depts/${id}`, method: 'GET' })
}

export function updateDeptApi(data) {
	return request({ url: '/depts', method: 'PUT', data })
}

export function deleteDeptApi(id) {
	return request({ url: `/depts/${id}`, method: 'DELETE' })
}
