<template>
	<view class="page">
		<view class="title-bar">员工管理</view>

		<view class="filter-bar">
			<view class="form-item">
				<text class="form-label">姓名</text>
				<input class="form-input" v-model="searchEmp.name" placeholder="请输入员工姓名" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">性别</text>
				<picker class="form-content" :range="genders" range-key="name" @change="onSearchGenderChange">
					<view class="picker-input">
						<text :class="searchEmp.gender !== '' ? 'picker-text' : 'picker-placeholder'">{{ searchGenderLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">开始日期</text>
				<picker class="form-content" mode="date" :value="searchEmp.begin" @change="(e) => searchEmp.begin = e.detail.value">
					<view class="picker-input">
						<text :class="searchEmp.begin ? 'picker-text' : 'picker-placeholder'">{{ searchEmp.begin || '请选择开始日期' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">结束日期</text>
				<picker class="form-content" mode="date" :value="searchEmp.end" @change="(e) => searchEmp.end = e.detail.value">
					<view class="picker-input">
						<text :class="searchEmp.end ? 'picker-text' : 'picker-placeholder'">{{ searchEmp.end || '请选择结束日期' }}</text>
					</view>
				</picker>
			</view>
			<view class="toolbar">
				<view class="btn btn-primary btn-sm" @click="handleSearch">查询</view>
				<view class="btn btn-info btn-sm" @click="handleReset">清空</view>
			</view>
		</view>

		<view class="toolbar">
			<view class="btn btn-primary btn-sm" @click="addEmp">+ 新增员工</view>
			<view class="btn btn-danger btn-sm" @click="deleteByIds">- 批量删除</view>
		</view>

		<view v-if="empList.length === 0" class="empty">暂无数据</view>
		<view class="list-item" v-for="row in empList" :key="row.id">
			<view class="list-row">
				<checkbox-group @change="(e) => onSelectChange(e, row.id)">
					<label class="select-label">
						<checkbox :value="String(row.id)" :checked="selectedIds.includes(row.id)" color="#409eff" />
						<text>选中</text>
					</label>
				</checkbox-group>
			</view>
			<view class="list-row">
				<text class="list-label">头像</text>
				<view class="list-value">
					<image v-if="row.image" class="avatar" :src="row.image" mode="aspectFill" />
					<text v-else class="list-value">无</text>
				</view>
			</view>
			<view class="list-row">
				<text class="list-label">姓名</text>
				<text class="list-value">{{ row.name }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">性别</text>
				<text class="list-value">{{ row.gender == 1 ? '男' : '女' }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">部门名称</text>
				<text class="list-value">{{ row.deptName }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">职位</text>
				<text class="list-value">{{ getJobTitle(row.job) }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">入职日期</text>
				<text class="list-value">{{ row.entryDate }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">最后操作时间</text>
				<text class="list-value">{{ row.updateTime }}</text>
			</view>
			<view class="list-actions">
				<view class="btn btn-primary btn-sm" @click="handleEdit(row.id)">编辑</view>
				<view class="btn btn-danger btn-sm" @click="handleDelete(row.id)">删除</view>
			</view>
		</view>

		<uni-pagination
			v-model:current-page="currentPage"
			v-model:page-size="pageSize"
			:total="total"
			:page-sizes="[10, 20, 30, 40]"
			@current-change="handleSearch"
			@size-change="onSizeChange"
		/>

		<uni-form-modal v-model:visible="dialogVisible" :title="dialogTitle" @confirm="save" @cancel="onDialogClose">
			<view class="form-item">
				<text class="form-label">用户名</text>
				<input class="form-input" v-model="employee.username" placeholder="请输入员工用户名，2-20个字" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">姓名</text>
				<input class="form-input" v-model="employee.name" placeholder="请输入员工姓名，2-10个字" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">性别</text>
				<picker class="form-content" :range="genders" range-key="name" @change="(e) => employee.gender = genders[e.detail.value].value">
					<view class="picker-input">
						<text :class="employee.gender !== '' ? 'picker-text' : 'picker-placeholder'">{{ genderLabel || '请选择性别' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">手机号</text>
				<input class="form-input" v-model="employee.phone" placeholder="请输入员工手机号" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">职位</text>
				<picker class="form-content" :range="jobs" range-key="name" @change="(e) => employee.job = jobs[e.detail.value].value">
					<view class="picker-input">
						<text :class="employee.job !== '' ? 'picker-text' : 'picker-placeholder'">{{ jobLabel || '请选择职位' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">薪资</text>
				<input class="form-input" type="number" v-model="employee.salary" placeholder="请输入员工薪资" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">所属部门</text>
				<picker class="form-content" :range="deptList" range-key="name" @change="(e) => employee.deptId = deptList[e.detail.value].id">
					<view class="picker-input">
						<text :class="employee.deptId !== '' ? 'picker-text' : 'picker-placeholder'">{{ deptLabel || '请选择部门' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">入职日期</text>
				<picker class="form-content" mode="date" :value="employee.entryDate" @change="(e) => employee.entryDate = e.detail.value">
					<view class="picker-input">
						<text :class="employee.entryDate ? 'picker-text' : 'picker-placeholder'">{{ employee.entryDate || '请选择入职日期' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">头像</text>
				<view class="form-content" @click="chooseAvatar">
					<image v-if="employee.image" class="upload-avatar" :src="employee.image" mode="aspectFill" />
					<view v-else class="upload-box">+ 上传</view>
				</view>
			</view>

			<view class="form-item">
				<text class="form-label">工作经历</text>
				<view class="form-content">
					<view class="btn btn-success btn-sm" @click="addExprItem">+ 添加工作经历</view>
				</view>
			</view>

			<view class="expr-item" v-for="(expr, index) in employee.exprList" :key="index">
				<view class="form-item">
					<text class="form-label">开始时间</text>
					<picker class="form-content" mode="date" :value="expr.begin" @change="(e) => expr.begin = e.detail.value">
						<view class="picker-input">
							<text :class="expr.begin ? 'picker-text' : 'picker-placeholder'">{{ expr.begin || '请选择开始时间' }}</text>
						</view>
					</picker>
				</view>
				<view class="form-item">
					<text class="form-label">结束时间</text>
					<picker class="form-content" mode="date" :value="expr.end" @change="(e) => expr.end = e.detail.value">
						<view class="picker-input">
							<text :class="expr.end ? 'picker-text' : 'picker-placeholder'">{{ expr.end || '请选择结束时间' }}</text>
						</view>
					</picker>
				</view>
				<view class="form-item">
					<text class="form-label">公司</text>
					<input class="form-input" v-model="expr.company" placeholder="请输入公司名称" placeholder-class="input-placeholder" />
				</view>
				<view class="form-item">
					<text class="form-label">职位</text>
					<input class="form-input" v-model="expr.job" placeholder="请输入职位" placeholder-class="input-placeholder" />
				</view>
				<view class="toolbar">
					<view class="btn btn-danger btn-sm" @click="delExprItem(index)">- 删除本职经历</view>
				</view>
			</view>
		</uni-form-modal>
	</view>
</template>

<script setup>
	import { ref, reactive, computed } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryPageApi, addEmpApi, queryInfoApi, updateEmpApi, deleteEmpApi } from '@/api/emp'
	import { queryAllApi as queryAllDeptApi } from '@/api/dept'
	import { uploadFile } from '@/utils/request'
	import UniPagination from '@/components/uni-pagination.vue'
	import UniFormModal from '@/components/uni-form-modal.vue'

	const jobs = ref([
		{ name: '班主任', value: 1 }, { name: '讲师', value: 2 }, { name: '学工主管', value: 3 },
		{ name: '教研主管', value: 4 }, { name: '咨询师', value: 5 }, { name: '其他', value: 6 }
	])
	const genders = ref([{ name: '男', value: 1 }, { name: '女', value: 2 }])
	const deptList = ref([])

	const searchEmp = reactive({ name: '', gender: '', begin: '', end: '' })
	const empList = ref([])
	const currentPage = ref(1)
	const pageSize = ref(10)
	const total = ref(0)
	const selectedIds = ref([])

	const dialogVisible = ref(false)
	const dialogTitle = ref('新增员工')
	const employee = reactive({
		id: '', username: '', name: '', gender: '', phone: '', job: '', salary: '',
		deptId: '', entryDate: '', image: '', exprList: []
	})

	const searchGenderLabel = computed(() => {
		const item = genders.value.find((g) => g.value === searchEmp.gender)
		return item ? item.name : ''
	})
	const genderLabel = computed(() => {
		const item = genders.value.find((g) => g.value === employee.gender)
		return item ? item.name : ''
	})
	const jobLabel = computed(() => {
		const item = jobs.value.find((j) => j.value === employee.job)
		return item ? item.name : ''
	})
	const deptLabel = computed(() => {
		const item = deptList.value.find((d) => d.id === employee.deptId)
		return item ? item.name : ''
	})

	onLoad(async () => {
		handleSearch()
		const result = await queryAllDeptApi()
		if (result.code) {
			deptList.value = result.data
		}
	})

	const handleSearch = async () => {
		const result = await queryPageApi(
			searchEmp.name, searchEmp.gender, searchEmp.begin, searchEmp.end,
			currentPage.value, pageSize.value
		)
		if (result.code) {
			empList.value = result.data.rows
			total.value = result.data.total
			selectedIds.value = []
		}
	}

	const onSizeChange = (size) => {
		pageSize.value = size
		currentPage.value = 1
		handleSearch()
	}

	const onSearchGenderChange = (e) => { searchEmp.gender = genders.value[e.detail.value].value }

	const handleReset = () => {
		searchEmp.name = ''
		searchEmp.gender = ''
		searchEmp.begin = ''
		searchEmp.end = ''
		currentPage.value = 1
		handleSearch()
	}

	const getJobTitle = (job) => {
		const map = { 1: '班主任', 2: '讲师', 3: '学工主管', 4: '教研主管', 5: '咨询师' }
		return map[job] || '其他'
	}

	const onSelectChange = (e, id) => {
		if (e.detail.value.length > 0) {
			if (!selectedIds.value.includes(id)) selectedIds.value.push(id)
		} else {
			selectedIds.value = selectedIds.value.filter((i) => i !== id)
		}
	}

	const resetEmployee = () => {
		employee.id = ''
		employee.username = ''
		employee.name = ''
		employee.gender = ''
		employee.phone = ''
		employee.job = ''
		employee.salary = ''
		employee.deptId = ''
		employee.entryDate = ''
		employee.image = ''
		employee.exprList = []
	}

	const onDialogClose = () => {
		resetEmployee()
	}

	const addEmp = () => {
		resetEmployee()
		dialogTitle.value = '新增员工'
		dialogVisible.value = true
	}

	const handleEdit = async (id) => {
		const result = await queryInfoApi(id)
		if (result.code) {
			resetEmployee()
			Object.assign(employee, result.data)
			if (!employee.exprList) employee.exprList = []
			employee.exprList.forEach((expr) => {
				if (!expr.begin && expr.exprDate) expr.begin = expr.exprDate[0]
				if (!expr.end && expr.exprDate) expr.end = expr.exprDate[1]
			})
			dialogTitle.value = '修改员工'
			dialogVisible.value = true
		}
	}

	const handleDelete = (id) => {
		uni.showModal({
			title: '提示',
			content: '确定删除该员工吗?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteEmpApi(id)
				if (result.code) {
					uni.showToast({ title: '删除员工成功', icon: 'success' })
					handleSearch()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}

	const deleteByIds = () => {
		if (selectedIds.value.length === 0) {
			uni.showToast({ title: '请先选择要删除的数据', icon: 'none' })
			return
		}
		uni.showModal({
			title: '提示',
			content: '确定删除选中员工吗?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteEmpApi(selectedIds.value)
				if (result.code) {
					uni.showToast({ title: '删除员工成功', icon: 'success' })
					handleSearch()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}

	const chooseAvatar = () => {
		uni.chooseImage({
			count: 1,
			sizeType: ['original', 'compressed'],
			success: async (res) => {
				const tempFilePath = res.tempFilePaths[0]
				const result = await uploadFile(tempFilePath)
				if (result.code) {
					employee.image = result.data
				} else {
					uni.showToast({ title: result.msg || '上传失败', icon: 'none' })
				}
			}
		})
	}

	const addExprItem = () => {
		if (!employee.exprList) employee.exprList = []
		employee.exprList.push({ begin: '', end: '', company: '', job: '' })
	}

	const delExprItem = (index) => {
		employee.exprList.splice(index, 1)
	}

	const validate = () => {
		if (!employee.username) { uni.showToast({ title: '请输入用户名', icon: 'none' }); return false }
		if (employee.username.length < 2 || employee.username.length > 20) { uni.showToast({ title: '用户名长度应在2到20个字符之间', icon: 'none' }); return false }
		if (!employee.name) { uni.showToast({ title: '请输入姓名', icon: 'none' }); return false }
		if (employee.name.length < 2 || employee.name.length > 10) { uni.showToast({ title: '姓名长度应在2到10个字符之间', icon: 'none' }); return false }
		if (employee.gender === '') { uni.showToast({ title: '请选择性别', icon: 'none' }); return false }
		if (!/^1\d{10}$/.test(employee.phone)) { uni.showToast({ title: '请输入有效的手机号', icon: 'none' }); return false }
		return true
	}

	const save = async () => {
		if (!validate()) return
		const result = employee.id ? await updateEmpApi({ ...employee }) : await addEmpApi({ ...employee })
		if (result.code) {
			uni.showToast({ title: '操作成功', icon: 'success' })
			dialogVisible.value = false
			handleSearch()
		} else {
			uni.showToast({ title: result.msg || '操作失败', icon: 'none' })
		}
	}
</script>

<style scoped>
	.select-label {
		display: flex;
		align-items: center;
		font-size: 26rpx;
		color: #606266;
	}

	.upload-box {
		width: 120rpx;
		height: 120rpx;
		border: 1rpx dashed #dcdfe6;
		border-radius: 10rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #909399;
		font-size: 26rpx;
	}

	.upload-avatar {
		width: 120rpx;
		height: 120rpx;
		border-radius: 10rpx;
	}

	.expr-item {
		background-color: #f8f9fb;
		border-radius: 12rpx;
		padding: 20rpx 20rpx 4rpx 20rpx;
		margin-bottom: 20rpx;
	}
</style>
