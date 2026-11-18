import { request } from '@/utils/request'

export function queryPageApi(page, pageSize) {
	return request({ url: '/logs/page', method: 'GET', data: { page, pageSize } })
}
