'use strict'

/** 职位字典（与前端 pages/emp 下拉框一致） */
const JOBS = {
	1: '班主任',
	2: '讲师',
	3: '学工主管',
	4: '教研主管',
	5: '咨询师',
	6: '其他'
}

/** 学历字典（与前端 pages/stu 下拉框一致） */
const DEGREES = {
	1: '初中',
	2: '高中',
	3: '大专',
	4: '本科',
	5: '硕士',
	6: '博士'
}

/** 学科字典（与前端 pages/clazz 下拉框一致） */
const SUBJECTS = {
	1: 'Java',
	2: '前端',
	3: '大数据',
	4: 'Python',
	5: 'Go',
	6: '嵌入式'
}

const GENDERS = {
	1: '男',
	2: '女'
}

module.exports = { JOBS, DEGREES, SUBJECTS, GENDERS }
