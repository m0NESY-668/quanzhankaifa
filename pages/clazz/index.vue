<template>
	<view class="page">
		<view class="title-bar">班级管理</view>

		<view class="filter-bar">
			<view class="form-item">
				<text class="form-label">班级名称</text>
				<input class="form-input" v-model="searchClazz.name" placeholder="请输入班级名称" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">开始时间</text>
				<picker class="form-content" mode="date" :value="searchClazz.begin" @change="onBeginChange">
					<view class="picker-input">
						<text :class="searchClazz.begin ? 'picker-text' : 'picker-placeholder'">{{ searchClazz.begin || '请选择开始时间' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">结束时间</text>
				<picker class="form-content" mode="date" :value="searchClazz.end" @change="onEndChange">
					<view class="picker-input">
						<text :class="searchClazz.end ? 'picker-text' : 'picker-placeholder'">{{ searchClazz.end || '请选择结束时间' }}</text>
					</view>
				</picker>
			</view>
			<view class="toolbar">
				<view class="btn btn-primary btn-sm" @click="handleSearch">查询</view>
				<view class="btn btn-info btn-sm" @click="clear">清空</view>
			</view>
		</view>

		<view class="toolbar">
			<view class="btn btn-success btn-sm" @click="addClazz">+ 新增班级</view>
		</view>

		<view v-if="tableData.length === 0" class="empty">暂无数据</view>
		<view class="list-item" v-for="(row, index) in tableData" :key="row.id">
			<view class="list-row">
				<text class="list-label">序号</text>
				<text class="list-value">{{ (pagination.currentPage - 1) * pagination.pageSize + index + 1 }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">班级名称</text>
				<text class="list-value">{{ row.name }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">班级教室</text>
				<text class="list-value">{{ row.room }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">班主任</text>
				<text class="list-value">{{ row.masterName }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">开课时间</text>
				<text class="list-value">{{ row.beginDate }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">结课时间</text>
				<text class="list-value">{{ row.endDate }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">状态</text>
				<text class="list-value">{{ row.status }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">最后修改时间</text>
				<text class="list-value">{{ row.updateTime }}</text>
			</view>
			<view class="list-actions">
				<view class="btn btn-primary btn-sm" @click="updateClazz(row.id)">编辑</view>
				<view class="btn btn-danger btn-sm" @click="delById(row.id)">删除</view>
			</view>
		</view>

		<uni-pagination
			v-model:current-page="pagination.currentPage"
			v-model:page-size="pagination.pageSize"
			:total="pagination.total"
			@current-change="queryPage"
			@size-change="onSizeChange"
		/>

		<uni-form-modal v-model:visible="dialogFormVisible" :title="formTitle" @confirm="save" @cancel="clearClazz">
			<view class="form-item">
				<text class="form-label">班级名称</text>
				<input class="form-input" v-model="clazz.name" placeholder="请输入班级名称" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">班级教室</text>
				<input class="form-input" v-model="clazz.room" placeholder="请输入班级教室" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">开课时间</text>
				<picker class="form-content" mode="date" :value="clazz.beginDate" @change="onFormBeginChange">
					<view class="picker-input">
						<text :class="clazz.beginDate ? 'picker-text' : 'picker-placeholder'">{{ clazz.beginDate || '请选择开课时间' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">结课时间</text>
				<picker class="form-content" mode="date" :value="clazz.endDate" @change="onFormEndChange">
					<view class="picker-input">
						<text :class="clazz.endDate ? 'picker-text' : 'picker-placeholder'">{{ clazz.endDate || '请选择结课时间' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">班主任</text>
				<picker class="form-content" :range="emps" range-key="name" @change="onMasterChange">
					<view class="picker-input">
						<text :class="clazz.masterId ? 'picker-text' : 'picker-placeholder'">{{ masterLabel || '请选择班主任' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">学科</text>
				<picker class="form-content" :range="subjects" range-key="name" @change="onSubjectChange">
					<view class="picker-input">
						<text :class="clazz.subject ? 'picker-text' : 'picker-placeholder'">{{ subjectLabel || '请选择学科' }}</text>
					</view>
				</picker>
			</view>
		</uni-form-modal>
	</view>
</template>

<script setup>
	import { ref, reactive, computed } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryPageApi, addApi, queryInfoApi, updateApi, deleteApi } from '@/api/clazz'
	import { queryAllApi as queryAllEmpApi } from '@/api/emp'
	import UniPagination from '@/components/uni-pagination.vue'
	import UniFormModal from '@/components/uni-form-modal.vue'

	const subjects = ref([
		{ name: 'Java', value: 1 }, { name: '前端', value: 2 }, { name: '大数据', value: 3 },
		{ name: 'Python', value: 4 }, { name: 'Go', value: 5 }, { name: '嵌入式', value: 6 }
	])
	const emps = ref([])
	const tableData = ref([])
	const searchClazz = reactive({ begin: '', end: '', name: '' })
	const pagination = reactive({ currentPage: 1, pageSize: 10, total: 0 })

	const dialogFormVisible = ref(false)
	const formTitle = ref('')
	const clazz = reactive({
		id: '', name: '', room: '', beginDate: '', endDate: '', subject: '', masterId: ''
	})

	const subjectLabel = computed(() => {
		const item = subjects.value.find((s) => s.value === clazz.subject)
		return item ? item.name : ''
	})
	const masterLabel = computed(() => {
		const item = emps.value.find((e) => e.id === clazz.masterId)
		return item ? item.name : ''
	})

	onLoad(() => {
		queryPage()
		queryAllEmp()
	})

	const queryAllEmp = async () => {
		const result = await queryAllEmpApi()
		if (result.code) {
			emps.value = result.data
		}
	}

	const queryPage = async () => {
		const result = await queryPageApi(
			searchClazz.begin,
			searchClazz.end,
			searchClazz.name,
			pagination.currentPage,
			pagination.pageSize
		)
		if (result.code) {
			tableData.value = result.data.rows
			pagination.total = result.data.total
		}
	}

	const handleSearch = () => {
		pagination.currentPage = 1
		queryPage()
	}

	const onSizeChange = (size) => {
		pagination.pageSize = size
		pagination.currentPage = 1
		queryPage()
	}

	const onBeginChange = (e) => { searchClazz.begin = e.detail.value }
	const onEndChange = (e) => { searchClazz.end = e.detail.value }

	const clear = () => {
		searchClazz.begin = ''
		searchClazz.end = ''
		searchClazz.name = ''
		pagination.currentPage = 1
		queryPage()
	}

	const clearClazz = () => {
		clazz.id = ''
		clazz.name = ''
		clazz.room = ''
		clazz.beginDate = ''
		clazz.endDate = ''
		clazz.subject = ''
		clazz.masterId = ''
	}

	const addClazz = () => {
		clearClazz()
		formTitle.value = '新增班级'
		dialogFormVisible.value = true
	}

	const updateClazz = async (id) => {
		clearClazz()
		const result = await queryInfoApi(id)
		if (result.code) {
			Object.assign(clazz, result.data)
			formTitle.value = '修改班级'
			dialogFormVisible.value = true
		}
	}

	const onFormBeginChange = (e) => { clazz.beginDate = e.detail.value }
	const onFormEndChange = (e) => { clazz.endDate = e.detail.value }
	const onMasterChange = (e) => { clazz.masterId = emps.value[e.detail.value].id }
	const onSubjectChange = (e) => { clazz.subject = subjects.value[e.detail.value].value }

	const validate = () => {
		if (!clazz.name) { uni.showToast({ title: '班级名称为必填项', icon: 'none' }); return false }
		if (clazz.name.length < 4 || clazz.name.length > 30) { uni.showToast({ title: '班级名称长度为4-30个字', icon: 'none' }); return false }
		if (!clazz.beginDate) { uni.showToast({ title: '开课时间为必填项', icon: 'none' }); return false }
		if (!clazz.endDate) { uni.showToast({ title: '结课时间为必填项', icon: 'none' }); return false }
		if (!clazz.subject) { uni.showToast({ title: '学科为必填项', icon: 'none' }); return false }
		return true
	}

	const save = async () => {
		if (!validate()) return
		let result
		if (clazz.id) {
			result = await updateApi({ ...clazz })
		} else {
			result = await addApi({ ...clazz })
		}
		if (result.code) {
			uni.showToast({ title: '操作成功', icon: 'success' })
			dialogFormVisible.value = false
			queryPage()
		} else {
			uni.showToast({ title: result.msg || '操作失败', icon: 'none' })
		}
	}

	const delById = (id) => {
		uni.showModal({
			title: '删除班级',
			content: '您确认删除此数据吗?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteApi(id)
				if (result.code) {
					uni.showToast({ title: '删除成功', icon: 'success' })
					queryPage()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}
</script>

<style scoped></style>
