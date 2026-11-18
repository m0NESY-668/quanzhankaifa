'use strict'

/**
 * 接口冒烟测试：启动服务后运行 `npm run smoke`。
 * 覆盖前端用到的全部接口，跑完会把测试数据清理掉。
 */

const BASE = process.env.SMOKE_BASE || 'http://localhost:3000'

let passed = 0
let failed = 0
const failures = []

function check(name, condition, detail) {
	if (condition) {
		passed += 1
		console.log(`  ok   ${name}`)
	} else {
		failed += 1
		failures.push(name)
		console.log(`  FAIL ${name}${detail ? ` -> ${JSON.stringify(detail)}` : ''}`)
	}
}

async function api(method, path, body) {
	const options = { method, headers: {} }
	if (body !== undefined) {
		options.headers['Content-Type'] = 'application/json'
		options.body = JSON.stringify(body)
	}
	const res = await fetch(`${BASE}${path}`, options)
	const text = await res.text()
	let json
	try {
		json = JSON.parse(text)
	} catch (err) {
		json = { raw: text }
	}
	return { status: res.status, body: json }
}

async function waitReady() {
	for (let i = 0; i < 30; i += 1) {
		try {
			const res = await fetch(`${BASE}/`)
			if (res.ok) return true
		} catch (err) {
			// 服务还没起来，继续等
		}
		await new Promise((resolve) => setTimeout(resolve, 300))
	}
	throw new Error(`服务未启动：${BASE}`)
}

async function main() {
	console.log(`\n冒烟测试目标：${BASE}\n`)
	await waitReady()

	const created = {}

	// ---------- 基础 ----------
	const home = await api('GET', '/')
	check('GET / 返回接口总览', home.status === 200 && home.body.code === 1)

	const notFound = await api('GET', '/not-exists')
	check('未知接口返回 404 + code 0', notFound.status === 404 && notFound.body.code === 0)

	// ---------- 部门 ----------
	const depts = await api('GET', '/depts')
	check('GET /depts 返回数组', Array.isArray(depts.body.data) && depts.body.data.length >= 3)

	const deptAdd = await api('POST', '/depts', { name: '冒烟测试部' })
	check('POST /depts 新增成功', deptAdd.body.code === 1 && deptAdd.body.data.id > 0, deptAdd.body)
	created.deptId = deptAdd.body.data.id

	const deptDup = await api('POST', '/depts', { name: '冒烟测试部' })
	check('POST /depts 重名被拦截', deptDup.body.code === 0)

	const deptInfo = await api('GET', `/depts/${created.deptId}`)
	check('GET /depts/:id 返回正确数据', deptInfo.body.data && deptInfo.body.data.name === '冒烟测试部')

	const deptUpdate = await api('PUT', '/depts', { id: created.deptId, name: '冒烟测试部改' })
	check('PUT /depts 修改成功', deptUpdate.body.code === 1)

	const deptBlocked = await api('DELETE', '/depts/1')
	check('DELETE /depts/:id 有员工时拒绝删除', deptBlocked.body.code === 0, deptBlocked.body)

	// ---------- 班级 ----------
	const clazzPage = await api('GET', '/clazzs?begin=&end=&name=&page=1&pageSize=2')
	check(
		'GET /clazzs 返回分页结构',
		clazzPage.body.data && Array.isArray(clazzPage.body.data.rows) && clazzPage.body.data.rows.length === 2 && clazzPage.body.data.total >= 4,
		clazzPage.body.data
	)

	const clazzList = await api('GET', '/clazzs/list')
	check('GET /clazzs/list 返回数组', Array.isArray(clazzList.body.data) && clazzList.body.data.length >= 4)

	const clazzAdd = await api('POST', '/clazzs', {
		name: '冒烟测试就业999期',
		room: '999教室',
		beginDate: '2024-07-01',
		endDate: '2024-12-01',
		subject: 1,
		masterId: 1
	})
	check(
		'POST /clazzs 新增并自动补 masterName',
		clazzAdd.body.code === 1 && clazzAdd.body.data.masterName === '张三',
		clazzAdd.body
	)
	created.clazzId = clazzAdd.body.data.id

	const clazzBad = await api('POST', '/clazzs', {
		name: '冒烟测试时间错乱班',
		beginDate: '2024-12-01',
		endDate: '2024-01-01',
		subject: 1
	})
	check('POST /clazzs 结课早于开课被拦截', clazzBad.body.code === 0)

	const clazzInfo = await api('GET', `/clazzs/${created.clazzId}`)
	check('GET /clazzs/:id 返回正确数据', clazzInfo.body.data && clazzInfo.body.data.room === '999教室')

	const clazzUpdate = await api('PUT', '/clazzs', {
		id: created.clazzId,
		name: '冒烟测试就业999期改',
		room: '998教室',
		beginDate: '2024-07-01',
		endDate: '2024-12-01',
		subject: 2,
		masterId: 2
	})
	check('PUT /clazzs 修改成功', clazzUpdate.body.code === 1)

	// ---------- 员工 ----------
	const empPage = await api('GET', '/emps?name=&gender=&begin=&end=&page=1&pageSize=10')
	check(
		'GET /emps 返回分页结构',
		empPage.body.data && empPage.body.data.total >= 6 && Array.isArray(empPage.body.data.rows),
		empPage.body.data
	)

	const empFilter = await api('GET', '/emps?name=张&gender=1&begin=&end=&page=1&pageSize=10')
	check('GET /emps 条件查询生效', empFilter.body.data.total >= 1 && empFilter.body.data.rows.every((e) => e.name.includes('张')))

	const empAdd = await api('POST', '/emps', {
		username: 'smokeuser',
		name: '冒烟员工',
		gender: 2,
		phone: '13700000000',
		job: 2,
		salary: 9000,
		deptId: created.deptId,
		entryDate: '2024-02-02',
		image: '',
		exprList: [{ begin: '2020-01-01', end: '2024-01-01', company: '测试公司', job: '讲师' }]
	})
	check(
		'POST /emps 新增并自动补 deptName',
		empAdd.body.code === 1 && empAdd.body.data.deptName === '冒烟测试部改',
		empAdd.body
	)
	created.empId = empAdd.body.data.id
	check('POST /emps 保存了工作经历', Array.isArray(empAdd.body.data.exprList) && empAdd.body.data.exprList.length === 1)

	const empInfo = await api('GET', `/emps/${created.empId}`)
	check('GET /emps/:id 返回正确数据', empInfo.body.data && empInfo.body.data.username === 'smokeuser')

	const empUpdate = await api('PUT', '/emps', {
		id: created.empId,
		username: 'smokeuser',
		name: '冒烟员工改',
		gender: 2,
		phone: '13700000001',
		job: 2,
		salary: 9100,
		deptId: created.deptId,
		entryDate: '2024-02-02',
		image: '',
		exprList: []
	})
	check('PUT /emps 修改成功', empUpdate.body.code === 1)

	const empBadPhone = await api('POST', '/emps', {
		username: 'smokebad', name: '冒烟坏号', gender: 1, phone: '123', job: 1, deptId: 1
	})
	check('POST /emps 手机号校验生效', empBadPhone.body.code === 0)

	// ---------- 学员 ----------
	const stuPage = await api('GET', '/students?clazzId=&degree=&name=&page=1&pageSize=10')
	check(
		'GET /students 返回分页结构',
		stuPage.body.data && stuPage.body.data.total >= 5 && Array.isArray(stuPage.body.data.rows),
		stuPage.body.data
	)

	const stuAdd = await api('POST', '/students', {
		name: '冒烟学员',
		no: '2024999999',
		clazzId: created.clazzId,
		gender: 1,
		phone: '13600000000',
		idCard: '110101200006060066',
		isCollege: 1,
		address: '北京市东城区',
		degree: 4,
		graduationDate: '2023-07-01'
	})
	check(
		'POST /students 新增并自动补 clazzName',
		stuAdd.body.code === 1 && stuAdd.body.data.clazzName === '冒烟测试就业999期改',
		stuAdd.body
	)
	created.studentId = stuAdd.body.data.id

	const stuInfo = await api('GET', `/students/${created.studentId}`)
	check('GET /students/:id 返回正确数据', stuInfo.body.data && stuInfo.body.data.no === '2024999999')

	const violation = await api('PUT', `/students/violation/${created.studentId}/3.5`)
	check('PUT /students/violation 成功', violation.body.code === 1)
	const stuAfterViolation = await api('GET', `/students/${created.studentId}`)
	check(
		'违纪后次数 +1、扣分 +3.5',
		stuAfterViolation.body.data.violationCount === 1 && stuAfterViolation.body.data.violationScore === 3.5,
		stuAfterViolation.body.data
	)

	const stuUpdate = await api('PUT', '/students', {
		id: created.studentId,
		name: '冒烟学员改',
		no: '2024999999',
		clazzId: created.clazzId,
		gender: 1,
		phone: '13600000000',
		idCard: '110101200006060066',
		isCollege: 1,
		address: '上海市静安区',
		degree: 5,
		graduationDate: '2023-07-01'
	})
	check('PUT /students 修改成功', stuUpdate.body.code === 1)
	const stuAfterUpdate = await api('GET', `/students/${created.studentId}`)
	check(
		'PUT /students 不覆盖违纪数据',
		stuAfterUpdate.body.data.violationCount === 1 && stuAfterUpdate.body.data.address === '上海市静安区',
		stuAfterUpdate.body.data
	)

	const stuDupNo = await api('POST', '/students', {
		name: '冒烟重复学号',
		no: '2024999999',
		gender: 1,
		phone: '13600000001',
		idCard: '110101200006060077',
		isCollege: 1
	})
	check('POST /students 学号重复被拦截', stuDupNo.body.code === 0)

	// ---------- 统计 ----------
	const jobData = await api('GET', '/report/empJobData')
	check(
		'GET /report/empJobData 结构正确',
		jobData.body.data && jobData.body.data.jobList.length === 5 && jobData.body.data.dataList.length === 5,
		jobData.body.data
	)

	const genderData = await api('GET', '/report/empGenderData')
	check(
		'GET /report/empGenderData 结构正确',
		Array.isArray(genderData.body.data) && genderData.body.data.length === 2,
		genderData.body.data
	)

	const countData = await api('GET', '/report/studentCountData')
	check(
		'GET /report/studentCountData 结构正确',
		countData.body.data && countData.body.data.clazzList.length === countData.body.data.dataList.length,
		countData.body.data
	)

	const degreeData = await api('GET', '/report/studentDegreeData')
	check('GET /report/studentDegreeData 结构正确', Array.isArray(degreeData.body.data))

	// ---------- 日志 ----------
	const logs = await api('GET', '/logs/page?page=1&pageSize=5')
	check(
		'GET /logs/page 返回分页日志',
		logs.body.data && logs.body.data.total > 0 && logs.body.data.rows[0].className.includes('Controller'),
		logs.body.data && logs.body.data.rows[0]
	)

	// ---------- 上传 ----------
	const png = Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
		'base64'
	)
	const form = new FormData()
	form.append('file', new Blob([png], { type: 'image/png' }), 'smoke.png')
	const uploadRes = await fetch(`${BASE}/upload`, { method: 'POST', body: form })
	const uploadBody = await uploadRes.json()
	check(
		'POST /upload 返回图片地址',
		uploadBody.code === 1 && /\/uploads\/.+\.png$/.test(uploadBody.data || ''),
		uploadBody
	)

	if (uploadBody.data) {
		const imageRes = await fetch(uploadBody.data)
		check('上传后的图片可以访问', imageRes.status === 200)
	}

	// ---------- 清理 ----------
	const delStu = await api('DELETE', `/students/${created.studentId}`)
	check('DELETE /students/:id 删除成功', delStu.body.code === 1)

	const delClazz = await api('DELETE', `/clazzs/${created.clazzId}`)
	check('DELETE /clazzs/:id 删除成功', delClazz.body.code === 1)

	const delEmp = await api('DELETE', `/emps/${created.empId}`)
	check('DELETE /emps/:id 删除成功', delEmp.body.code === 1)

	const delDept = await api('DELETE', `/depts/${created.deptId}`)
	check('DELETE /depts/:id 删除成功', delDept.body.code === 1)

	console.log(`\n结果：通过 ${passed} 项，失败 ${failed} 项\n`)
	if (failed > 0) {
		console.log(`失败用例：\n  - ${failures.join('\n  - ')}\n`)
		process.exit(1)
	}
}

main().catch((err) => {
	console.error('\n冒烟测试异常：', err)
	process.exit(1)
})
