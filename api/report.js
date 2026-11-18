import { request } from '@/utils/request'

export function queryEmpJobDataApi() {
	return request({ url: '/report/empJobData', method: 'GET' })
}

export function queryEmpGenderDataApi() {
	return request({ url: '/report/empGenderData', method: 'GET' })
}

export function queryStudentCountDataApi() {
	return request({ url: '/report/studentCountData', method: 'GET' })
}

export function queryStudentDegreeDataApi() {
	return request({ url: '/report/studentDegreeData', method: 'GET' })
}
