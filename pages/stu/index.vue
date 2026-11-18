<template>
	<view class="page">
		<view class="title-bar">学员管理</view>

		<view class="filter-bar">
			<view class="form-item">
				<text class="form-label">姓名</text>
				<input class="form-input" v-model="searchStu.name" placeholder="请输入学生姓名" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">最高学历</text>
				<picker class="form-content" :range="degrees" range-key="name" @change="onSearchDegreeChange">
					<view class="picker-input">
						<text :class="searchStu.degree !== '' ? 'picker-text' : 'picker-placeholder'">{{ searchDegreeLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">所属班级</text>
				<picker class="form-content" :range="clazzs" range-key="name" @change="onSearchClazzChange">
					<view class="picker-input">
						<text :class="searchStu.clazzId !== '' ? 'picker-text' : 'picker-placeholder'">{{ searchClazzLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="toolbar">
				<view class="btn btn-primary btn-sm" @click="handleSearch">查询</view>
				<view class="btn btn-info btn-sm" @click="clear">清空</view>
			</view>
		</view>

		<view class="toolbar">
			<view class="btn btn-success btn-sm" @click="addStu">+ 新增学员</view>
			<view class="btn btn-danger btn-sm" @click="delByIds">- 批量删除</view>
		</view>

		<view v-if="tableData.length === 0" class="empty">暂无数据</view>
		<view class="list-item" v-for="(row, index) in tableData" :key="row.id">
			<view class="list-row">
				<checkbox-group @change="(e) => onSelectChange(e, row.id)">
					<label class="select-label">
						<checkbox :value="String(row.id)" :checked="selectIds.includes(row.id)" color="#409eff" />
						<text>选中</text>
					</label>
				</checkbox-group>
			</view>
			<view class="list-row">
				<text class="list-label">序号</text>
				<text class="list-value">{{ (pagination.currentPage - 1) * pagination.pageSize + index + 1 }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">姓名</text>
				<text class="list-value">{{ row.name }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">学号</text>
				<text class="list-value">{{ row.no }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">班级</text>
				<text class="list-value">{{ row.clazzName }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">性别</text>
				<text class="list-value">{{ row.gender == 1 ? '男' : '女' }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">手机号</text>
				<text class="list-value">{{ row.phone }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">最高学历</text>
				<text class="list-value">{{ getDegreeTitle(row.degree) }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">违纪次数</text>
				<text class="list-value">{{ row.violationCount }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">违纪扣分</text>
				<text class="list-value">{{ row.violationScore }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">最后修改时间</text>
				<text class="list-value">{{ row.updateTime }}</text>
			</view>
			<view class="list-actions">
				<view class="btn btn-primary btn-sm" @click="updateStu(row.id)">编辑</view>
				<view class="btn btn-warning btn-sm" @click="openViolation(row.id)">违纪</view>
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

		<uni-form-modal v-model:visible="dialogFormVisible" :title="formTitle" @confirm="save" @cancel="clearStu">
			<view class="form-item">
				<text class="form-label">姓名</text>
				<input class="form-input" v-model="stu.name" placeholder="请输入学员姓名" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">学号</text>
				<input class="form-input" v-model="stu.no" placeholder="请输入学员学号" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">性别</text>
				<picker class="form-content" :range="genders" range-key="name" @change="(e) => stu.gender = genders[e.detail.value].value">
					<view class="picker-input">
						<text :class="stu.gender !== '' ? 'picker-text' : 'picker-placeholder'">{{ genderLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">手机号</text>
				<input class="form-input" v-model="stu.phone" placeholder="请输入手机号" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">身份证号</text>
				<input class="form-input" v-model="stu.idCard" placeholder="请输入身份证号" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">是否院校</text>
				<picker class="form-content" :range="whethers" range-key="name" @change="(e) => stu.isCollege = whethers[e.detail.value].value">
					<view class="picker-input">
						<text :class="stu.isCollege !== '' ? 'picker-text' : 'picker-placeholder'">{{ collegeLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">联系地址</text>
				<input class="form-input" v-model="stu.address" placeholder="请输入联系地址" placeholder-class="input-placeholder" />
			</view>
			<view class="form-item">
				<text class="form-label">最高学历</text>
				<picker class="form-content" :range="degrees" range-key="name" @change="(e) => stu.degree = degrees[e.detail.value].value">
					<view class="picker-input">
						<text :class="stu.degree !== '' ? 'picker-text' : 'picker-placeholder'">{{ degreeLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">毕业时间</text>
				<picker class="form-content" mode="date" :value="stu.graduationDate" @change="(e) => stu.graduationDate = e.detail.value">
					<view class="picker-input">
						<text :class="stu.graduationDate ? 'picker-text' : 'picker-placeholder'">{{ stu.graduationDate || '请选择毕业时间' }}</text>
					</view>
				</picker>
			</view>
			<view class="form-item">
				<text class="form-label">所属班级</text>
				<picker class="form-content" :range="clazzs" range-key="name" @change="(e) => stu.clazzId = clazzs[e.detail.value].id">
					<view class="picker-input">
						<text :class="stu.clazzId !== '' ? 'picker-text' : 'picker-placeholder'">{{ clazzLabel || '请选择' }}</text>
					</view>
				</picker>
			</view>
		</uni-form-modal>

		<uni-form-modal v-model:visible="violationVisible" title="违纪处理" confirm-text="确认" @confirm="saveViolation" @cancel="violationScore = ''">
			<view class="form-item">
				<text class="form-label">违纪扣分</text>
				<input class="form-input" type="number" v-model="violationScore" placeholder="请输入违纪扣分" placeholder-class="input-placeholder" />
			</view>
		</uni-form-modal>
	</view>
</template>

<script setup>
	import { ref, reactive, computed } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryPageApi, addApi, queryInfoApi, updateApi, deleteApi, handleViolationApi } from '@/api/stu'
	import { queryAllApi as queryAllClazzApi } from '@/api/clazz'
	import UniPagination from '@/components/uni-pagination.vue'
	import UniFormModal from '@/components/uni-form-modal.vue'

	const degrees = ref([
		{ name: '初中', value: 1 }, { name: '高中', value: 2 }, { name: '大专', value: 3 },
		{ name: '本科', value: 4 }, { name: '硕士', value: 5 }, { name: '博士', value: 6 }
	])
	const genders = ref([{ name: '男', value: 1 }, { name: '女', value: 2 }])
	const whethers = ref([{ name: '是', value: 1 }, { name: '否', value: 0 }])
	const clazzs = ref([])
	const tableData = ref([])
	const selectIds = ref([])

	const searchStu = reactive({ clazzId: '', degree: '', name: '' })
	const pagination = reactive({ currentPage: 1, pageSize: 10, total: 0 })

	const dialogFormVisible = ref(false)
	const formTitle = ref('')
	const stu = reactive({
		id: '', name: '', no: '', gender: '', phone: '', idCard: '', isCollege: '',
		address: '', degree: '', graduationDate: '', clazzId: ''
	})

	const violationVisible = ref(false)
	const violationScore = ref('')
	const violationId = ref('')

	const searchDegreeLabel = computed(() => {
		const item = degrees.value.find((d) => d.value === searchStu.degree)
		return item ? item.name : ''
	})
	const searchClazzLabel = computed(() => {
		const item = clazzs.value.find((c) => c.id === searchStu.clazzId)
		return item ? item.name : ''
	})
	const genderLabel = computed(() => {
		const item = genders.value.find((g) => g.value === stu.gender)
		return item ? item.name : ''
	})
	const collegeLabel = computed(() => {
		const item = whethers.value.find((w) => w.value === stu.isCollege)
		return item ? item.name : ''
	})
	const degreeLabel = computed(() => {
		const item = degrees.value.find((d) => d.value === stu.degree)
		return item ? item.name : ''
	})
	const clazzLabel = computed(() => {
		const item = clazzs.value.find((c) => c.id === stu.clazzId)
		return item ? item.name : ''
	})

	onLoad(() => {
		queryPage()
		queryAllClazz()
	})

	const queryAllClazz = async () => {
		const result = await queryAllClazzApi()
		if (result.code) {
			clazzs.value = result.data
		}
	}

	const queryPage = async () => {
		const result = await queryPageApi(
			searchStu.clazzId,
			searchStu.degree,
			searchStu.name,
			pagination.currentPage,
			pagination.pageSize
		)
		if (result.code) {
			tableData.value = result.data.rows
			pagination.total = result.data.total
			selectIds.value = []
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

	const onSearchDegreeChange = (e) => { searchStu.degree = degrees.value[e.detail.value].value }
	const onSearchClazzChange = (e) => { searchStu.clazzId = clazzs.value[e.detail.value].id }

	const clear = () => {
		searchStu.clazzId = ''
		searchStu.degree = ''
		searchStu.name = ''
		pagination.currentPage = 1
		queryPage()
	}

	const onSelectChange = (e, id) => {
		if (e.detail.value.length > 0) {
			if (!selectIds.value.includes(id)) selectIds.value.push(id)
		} else {
			selectIds.value = selectIds.value.filter((i) => i !== id)
		}
	}

	const getDegreeTitle = (degree) => {
		const map = { 1: '初中', 2: '高中', 3: '大专', 4: '本科', 5: '硕士', 6: '博士' }
		return map[degree] || '其他'
	}

	const clearStu = () => {
		stu.id = ''
		stu.name = ''
		stu.no = ''
		stu.gender = ''
		stu.phone = ''
		stu.idCard = ''
		stu.isCollege = ''
		stu.address = ''
		stu.degree = ''
		stu.graduationDate = ''
		stu.clazzId = ''
	}

	const addStu = () => {
		clearStu()
		formTitle.value = '新增学员'
		dialogFormVisible.value = true
	}

	const updateStu = async (id) => {
		clearStu()
		const result = await queryInfoApi(id)
		if (result.code) {
			Object.assign(stu, result.data)
			formTitle.value = '修改学员'
			dialogFormVisible.value = true
		}
	}

	const validate = () => {
		if (!stu.name) { uni.showToast({ title: '姓名为必填项', icon: 'none' }); return false }
		if (stu.name.length < 2 || stu.name.length > 10) { uni.showToast({ title: '姓名长度为2-10个字', icon: 'none' }); return false }
		if (!stu.no) { uni.showToast({ title: '学号为必填项', icon: 'none' }); return false }
		if (stu.no.length !== 10) { uni.showToast({ title: '学号长度为10个字', icon: 'none' }); return false }
		if (stu.gender === '') { uni.showToast({ title: '性别为必填项', icon: 'none' }); return false }
		if (!/^1[3-9]\d{9}$/.test(stu.phone)) { uni.showToast({ title: '请输入合法的手机号', icon: 'none' }); return false }
		if (!/^\d{18}$/.test(stu.idCard)) { uni.showToast({ title: '请输入合法的身份证号', icon: 'none' }); return false }
		if (stu.isCollege === '') { uni.showToast({ title: '是否院校学员为必填项', icon: 'none' }); return false }
		return true
	}

	const save = async () => {
		if (!validate()) return
		let result
		if (stu.id) {
			result = await updateApi({ ...stu })
		} else {
			result = await addApi({ ...stu })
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
			title: '删除学生',
			content: '您确认删除此数据吗?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteApi(`${id}`)
				if (result.code) {
					uni.showToast({ title: '删除成功', icon: 'success' })
					queryPage()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}

	const delByIds = () => {
		if (selectIds.value.length === 0) {
			uni.showToast({ title: '请先选择要删除的数据', icon: 'none' })
			return
		}
		uni.showModal({
			title: '删除学生',
			content: '您确认删除此数据吗?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteApi(selectIds.value.join(','))
				if (result.code) {
					uni.showToast({ title: '删除成功', icon: 'success' })
					queryPage()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}

	const openViolation = (id) => {
		violationId.value = id
		violationScore.value = ''
		violationVisible.value = true
	}

	const saveViolation = async () => {
		if (violationScore.value === '' || isNaN(Number(violationScore.value))) {
			uni.showToast({ title: '数据无效', icon: 'none' })
			return
		}
		const result = await handleViolationApi(violationId.value, violationScore.value)
		if (result.code) {
			uni.showToast({ title: '处理成功', icon: 'success' })
			violationVisible.value = false
			violationScore.value = ''
			queryPage()
		} else {
			uni.showToast({ title: result.msg || '处理失败', icon: 'none' })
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
</style>
