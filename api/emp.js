import { request } from '@/utils/request'

export function queryPageApi(name, gender, begin, end, page, pageSize) {
	return request({
		url: '/emps',
		method: 'GET',
		data: { name, gender, begin, end, page, pageSize }
	})
}

export function queryAllApi() {
	return request({ url: '/emps/list', method: 'GET' })
}

export function addEmpApi(data) {
	return request({ url: '/emps', method: 'POST', data })
}

export function queryInfoApi(id) {
	return request({ url: `/emps/${id}`, method: 'GET' })
}

export function updateEmpApi(data) {
	return request({ url: '/emps', method: 'PUT', data })
}

export function deleteEmpApi(ids) {
	return request({ url: `/emps/${ids}`, method: 'DELETE' })
}
