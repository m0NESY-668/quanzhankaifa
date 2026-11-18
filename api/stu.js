import { request } from '@/utils/request'

export function queryPageApi(clazzId, degree, name, page, pageSize) {
	return request({
		url: '/students',
		method: 'GET',
		data: { clazzId, degree, name, page, pageSize }
	})
}

export function addApi(data) {
	return request({ url: '/students', method: 'POST', data })
}

export function queryInfoApi(id) {
	return request({ url: `/students/${id}`, method: 'GET' })
}

export function updateApi(data) {
	return request({ url: '/students', method: 'PUT', data })
}

export function deleteApi(ids) {
	return request({ url: `/students/${ids}`, method: 'DELETE' })
}

export function handleViolationApi(id, score) {
	return request({ url: `/students/violation/${id}/${score}`, method: 'PUT' })
}
