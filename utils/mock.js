const clazzSeed = { value: 100 }
const empSeed = { value: 100 }
const stuSeed = { value: 100 }
const deptSeed = { value: 100 }

const depts = [
	{ id: 1, name: '教研部', updateTime: '2024-01-01 09:00:00' },
	{ id: 2, name: '学工部', updateTime: '2024-01-02 09:00:00' },
	{ id: 3, name: '咨询部', updateTime: '2024-01-03 09:00:00' }
]

const emps = [
	{ id: 1, username: 'zhangsan', name: '张三', gender: 1, phone: '13800000001', job: 1, salary: 15000, deptId: 1, deptName: '教研部', entryDate: '2020-01-01', image: '', updateTime: '2024-01-01 09:00:00', exprList: [{ begin: '2018-01-01', end: '2020-01-01', company: '北京科技有限公司', job: '讲师' }] },
	{ id: 2, username: 'lisi', name: '李四', gender: 1, phone: '13800000002', job: 2, salary: 13000, deptId: 1, deptName: '教研部', entryDate: '2021-03-01', image: '', updateTime: '2024-01-02 09:00:00', exprList: [] },
	{ id: 3, username: 'wangwu', name: '王五', gender: 1, phone: '13800000003', job: 3, salary: 14000, deptId: 2, deptName: '学工部', entryDate: '2019-06-01', image: '', updateTime: '2024-01-03 09:00:00', exprList: [] },
	{ id: 4, username: 'zhaoliu', name: '赵六', gender: 2, phone: '13800000004', job: 2, salary: 12000, deptId: 1, deptName: '教研部', entryDate: '2022-02-01', image: '', updateTime: '2024-01-04 09:00:00', exprList: [] },
	{ id: 5, username: 'qianqi', name: '钱七', gender: 2, phone: '13800000005', job: 4, salary: 18000, deptId: 1, deptName: '教研部', entryDate: '2018-09-01', image: '', updateTime: '2024-01-05 09:00:00', exprList: [] },
	{ id: 6, username: 'sunba', name: '孙八', gender: 1, phone: '13800000006', job: 5, salary: 11000, deptId: 3, deptName: '咨询部', entryDate: '2023-05-01', image: '', updateTime: '2024-01-06 09:00:00', exprList: [] }
]

const clazzs = [
	{ id: 1, name: 'JavaEE就业163期', room: '301教室', masterId: 1, masterName: '张三', beginDate: '2024-03-01', endDate: '2024-09-01', status: '已开课', subject: 1, updateTime: '2024-03-01 10:00:00' },
	{ id: 2, name: '前端就业164期', room: '302教室', masterId: 2, masterName: '李四', beginDate: '2024-04-01', endDate: '2024-10-01', status: '未开课', subject: 2, updateTime: '2024-04-01 10:00:00' },
	{ id: 3, name: '大数据就业165期', room: '303教室', masterId: 3, masterName: '王五', beginDate: '2024-05-01', endDate: '2024-11-01', status: '已开课', subject: 3, updateTime: '2024-05-01 10:00:00' },
	{ id: 4, name: 'Python就业166期', room: '304教室', masterId: 4, masterName: '赵六', beginDate: '2024-06-01', endDate: '2024-12-01', status: '未开课', subject: 4, updateTime: '2024-06-01 10:00:00' }
]

const students = [
	{ id: 1, name: '陈一', no: '2024000001', clazzId: 1, clazzName: 'JavaEE就业163期', gender: 1, phone: '13900000001', idCard: '110101200001010011', isCollege: 1, address: '北京市海淀区', degree: 4, graduationDate: '2023-07-01', violationCount: 0, violationScore: 0, updateTime: '2024-03-02 10:00:00' },
	{ id: 2, name: '林二', no: '2024000002', clazzId: 2, clazzName: '前端就业164期', gender: 2, phone: '13900000002', idCard: '110101200002020022', isCollege: 0, address: '上海市浦东新区', degree: 3, graduationDate: '2022-07-01', violationCount: 1, violationScore: 2, updateTime: '2024-04-02 10:00:00' },
	{ id: 3, name: '黄三', no: '2024000003', clazzId: 3, clazzName: '大数据就业165期', gender: 1, phone: '13900000003', idCard: '110101200003030033', isCollege: 1, address: '广州市天河区', degree: 5, graduationDate: '2021-07-01', violationCount: 0, violationScore: 0, updateTime: '2024-05-02 10:00:00' },
	{ id: 4, name: '周四', no: '2024000004', clazzId: 1, clazzName: 'JavaEE就业163期', gender: 2, phone: '13900000004', idCard: '110101200004040044', isCollege: 1, address: '深圳市南山区', degree: 4, graduationDate: '2023-07-01', violationCount: 2, violationScore: 5, updateTime: '2024-03-03 10:00:00' },
	{ id: 5, name: '吴五', no: '2024000005', clazzId: 4, clazzName: 'Python就业166期', gender: 1, phone: '13900000005', idCard: '110101200005050055', isCollege: 0, address: '杭州市西湖区', degree: 2, graduationDate: '2020-07-01', violationCount: 0, violationScore: 0, updateTime: '2024-06-02 10:00:00' }
]

const logs = [
	{ id: 1, operateEmpName: '张三', operateTime: '2024-01-01 10:00:00', className: 'com.itheima.controller.DeptController', methodName: 'list', costTime: 35, methodParams: '{}', returnValue: 'Result(code=1, msg=success)' },
	{ id: 2, operateEmpName: '李四', operateTime: '2024-01-02 11:20:00', className: 'com.itheima.controller.EmpController', methodName: 'page', costTime: 42, methodParams: '{"page":1,"pageSize":10}', returnValue: 'Result(code=1, msg=success)' },
	{ id: 3, operateEmpName: '王五', operateTime: '2024-01-03 09:30:00', className: 'com.itheima.controller.ClazzController', methodName: 'save', costTime: 58, methodParams: '{"name":"JavaEE就业163期"}', returnValue: 'Result(code=1, msg=success)' },
	{ id: 4, operateEmpName: '赵六', operateTime: '2024-01-04 14:05:00', className: 'com.itheima.controller.StudentController', methodName: 'delete', costTime: 27, methodParams: '[1,2]', returnValue: 'Result(code=1, msg=success)' },
	{ id: 5, operateEmpName: '钱七', operateTime: '2024-01-05 16:45:00', className: 'com.itheima.controller.ReportController', methodName: 'empJobData', costTime: 19, methodParams: '{}', returnValue: 'Result(code=1, msg=success)' }
]

const empJobData = {
	jobList: ['班主任', '讲师', '学工主管', '教研主管', '咨询师'],
	dataList: [1, 2, 1, 1, 1]
}

const empGenderData = [
	{ name: '男', value: 4 },
	{ name: '女', value: 2 }
]

const studentCountData = {
	clazzList: ['JavaEE就业163期', '前端就业164期', '大数据就业165期', 'Python就业166期'],
	dataList: [2, 2, 1, 1]
}

const studentDegreeData = [
	{ name: '本科', value: 2 },
	{ name: '大专', value: 1 },
	{ name: '硕士', value: 1 },
	{ name: '高中', value: 1 }
]

function now() {
	const d = new Date()
	const p = (n) => String(n).padStart(2, '0')
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function ok(data) {
	return Promise.resolve({ code: 1, msg: 'success', data: data === undefined ? null : data })
}

function paginate(list, page, pageSize) {
	const p = Number(page) || 1
	const size = Number(pageSize) || 10
	const start = (p - 1) * size
	return { total: list.length, rows: list.slice(start, start + size) }
}

function empNameById(id) {
	const item = emps.find((e) => e.id === Number(id))
	return item ? item.name : ''
}

function deptNameById(id) {
	const item = depts.find((d) => d.id === Number(id))
	return item ? item.name : ''
}

function clazzNameById(id) {
	const item = clazzs.find((c) => c.id === Number(id))
	return item ? item.name : ''
}

function route(method, url, data) {
	if (url === '/report/empJobData') return ok(empJobData)
	if (url === '/report/empGenderData') return ok(empGenderData)
	if (url === '/report/studentCountData') return ok(studentCountData)
	if (url === '/report/studentDegreeData') return ok(studentDegreeData)

	if (url === '/logs/page') return ok(paginate(logs, data.page, data.pageSize))

	if (url === '/clazzs/list') return ok(clazzs)
	if (url === '/clazzs') {
		if (method === 'GET') {
			const list = clazzs.filter((c) =>
				(!data.name || c.name.includes(data.name)) &&
				(!data.begin || c.beginDate >= data.begin) &&
				(!data.end || c.endDate <= data.end)
			)
			return ok(paginate(list, data.page, data.pageSize))
		}
		if (method === 'POST') {
			const item = { ...data, id: ++clazzSeed.value, masterName: empNameById(data.masterId), status: data.status || '未开课', updateTime: now() }
			clazzs.push(item)
			return ok(item)
		}
		if (method === 'PUT') {
			const idx = clazzs.findIndex((c) => c.id === data.id)
			if (idx > -1) clazzs[idx] = { ...clazzs[idx], ...data, masterName: empNameById(data.masterId), updateTime: now() }
			return ok(null)
		}
	}
	let m = url.match(/^\/clazzs\/(\d+)$/)
	if (m) {
		const id = Number(m[1])
		if (method === 'GET') return ok(clazzs.find((c) => c.id === id))
		if (method === 'DELETE') {
			const idx = clazzs.findIndex((c) => c.id === id)
			if (idx > -1) clazzs.splice(idx, 1)
			return ok(null)
		}
	}

	if (url === '/depts') {
		if (method === 'GET') return ok(depts)
		if (method === 'POST') {
			const item = { id: ++deptSeed.value, name: data.name, updateTime: now() }
			depts.unshift(item)
			return ok(item)
		}
		if (method === 'PUT') {
			const idx = depts.findIndex((d) => d.id === data.id)
			if (idx > -1) depts[idx] = { ...depts[idx], ...data, updateTime: now() }
			return ok(null)
		}
	}
	m = url.match(/^\/depts\/(\d+)$/)
	if (m) {
		const id = Number(m[1])
		if (method === 'GET') return ok(depts.find((d) => d.id === id))
		if (method === 'DELETE') {
			const idx = depts.findIndex((d) => d.id === id)
			if (idx > -1) depts.splice(idx, 1)
			return ok(null)
		}
	}

	if (url === '/emps/list') return ok(emps)
	if (url === '/emps') {
		if (method === 'GET') {
			const list = emps.filter((e) =>
				(!data.name || e.name.includes(data.name)) &&
				(!data.gender || e.gender === data.gender) &&
				(!data.begin || e.entryDate >= data.begin) &&
				(!data.end || e.entryDate <= data.end)
			)
			return ok(paginate(list, data.page, data.pageSize))
		}
		if (method === 'POST') {
			const item = { ...data, id: ++empSeed.value, deptName: deptNameById(data.deptId), exprList: data.exprList || [], updateTime: now() }
			emps.push(item)
			return ok(item)
		}
		if (method === 'PUT') {
			const idx = emps.findIndex((e) => e.id === data.id)
			if (idx > -1) emps[idx] = { ...emps[idx], ...data, deptName: deptNameById(data.deptId), updateTime: now() }
			return ok(null)
		}
	}
	m = url.match(/^\/emps\/([0-9,]+)$/)
	if (m) {
		const ids = m[1].split(',').map(Number)
		if (method === 'GET') return ok(emps.find((e) => e.id === ids[0]))
		if (method === 'DELETE') {
			ids.forEach((id) => {
				const idx = emps.findIndex((e) => e.id === id)
				if (idx > -1) emps.splice(idx, 1)
			})
			return ok(null)
		}
	}

	if (url === '/students') {
		if (method === 'GET') {
			const list = students.filter((s) =>
				(!data.name || s.name.includes(data.name)) &&
				(!data.clazzId || s.clazzId === data.clazzId) &&
				(!data.degree || s.degree === data.degree)
			)
			return ok(paginate(list, data.page, data.pageSize))
		}
		if (method === 'POST') {
			const item = { ...data, id: ++stuSeed.value, clazzName: clazzNameById(data.clazzId), violationCount: 0, violationScore: 0, updateTime: now() }
			students.push(item)
			return ok(item)
		}
		if (method === 'PUT') {
			const idx = students.findIndex((s) => s.id === data.id)
			if (idx > -1) students[idx] = { ...students[idx], ...data, clazzName: clazzNameById(data.clazzId), updateTime: now() }
			return ok(null)
		}
	}
	m = url.match(/^\/students\/violation\/(\d+)\/([\d.]+)$/)
	if (m) {
		const id = Number(m[1])
		const score = Number(m[2])
		const item = students.find((s) => s.id === id)
		if (item) {
			item.violationCount = (item.violationCount || 0) + 1
			item.violationScore = (item.violationScore || 0) + score
			item.updateTime = now()
		}
		return ok(null)
	}
	m = url.match(/^\/students\/([0-9,]+)$/)
	if (m) {
		const ids = m[1].split(',').map(Number)
		if (method === 'GET') return ok(students.find((s) => s.id === ids[0]))
		if (method === 'DELETE') {
			ids.forEach((id) => {
				const idx = students.findIndex((s) => s.id === id)
				if (idx > -1) students.splice(idx, 1)
			})
			return ok(null)
		}
	}

	return Promise.resolve({ code: 0, msg: '未匹配到 Mock 接口: ' + method + ' ' + url, data: null })
}

export function mockRequest(options) {
	const method = (options.method || 'GET').toUpperCase()
	return route(method, options.url, options.data || {})
}

export function mockUpload() {
	const placeholder = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
	return Promise.resolve({ code: 1, msg: 'success', data: placeholder })
}
