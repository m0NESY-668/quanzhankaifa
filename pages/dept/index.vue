<template>
	<view class="page">
		<view class="title-bar">部门管理</view>

		<view class="toolbar">
			<view class="btn btn-primary btn-sm" @click="add">+ 新增部门</view>
		</view>

		<view v-if="tableData.length === 0" class="empty">暂无数据</view>
		<view class="list-item" v-for="(row, index) in tableData" :key="row.id">
			<view class="list-row">
				<text class="list-label">序号</text>
				<text class="list-value">{{ index + 1 }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">部门名称</text>
				<text class="list-value">{{ row.name }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">最后修改时间</text>
				<text class="list-value">{{ row.updateTime }}</text>
			</view>
			<view class="list-actions">
				<view class="btn btn-primary btn-sm" @click="handleEdit(row)">修改</view>
				<view class="btn btn-danger btn-sm" @click="handleDelete(row)">删除</view>
			</view>
		</view>

		<uni-form-modal v-model:visible="showDialog" :title="formTitle" @confirm="save" @cancel="onClose">
			<view class="form-item">
				<text class="form-label">部门名称</text>
				<input class="form-input" v-model="deptForm.name" placeholder="请输入部门名称" placeholder-class="input-placeholder" />
			</view>
		</uni-form-modal>
	</view>
</template>

<script setup>
	import { ref, reactive } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryAllApi, addDeptApi, queryInfoApi, updateDeptApi, deleteDeptApi } from '@/api/dept'
	import UniFormModal from '@/components/uni-form-modal.vue'

	const tableData = ref([])
	const showDialog = ref(false)
	const formTitle = ref('')
	const deptForm = reactive({ id: '', name: '' })

	const queryAll = async () => {
		const result = await queryAllApi()
		if (result.code) {
			tableData.value = result.data
		}
	}

	onLoad(() => {
		queryAll()
	})

	const add = () => {
		formTitle.value = '新增部门'
		deptForm.id = ''
		deptForm.name = ''
		showDialog.value = true
	}

	const handleEdit = async (row) => {
		formTitle.value = '修改部门'
		const result = await queryInfoApi(row.id)
		if (result.code) {
			deptForm.id = result.data.id
			deptForm.name = result.data.name
			showDialog.value = true
		}
	}

	const onClose = () => {
		deptForm.id = ''
		deptForm.name = ''
	}

	const validate = () => {
		if (!deptForm.name) {
			uni.showToast({ title: '请输入部门名称', icon: 'none' })
			return false
		}
		if (deptForm.name.length < 2 || deptForm.name.length > 10) {
			uni.showToast({ title: '长度在 2 到 10 个字符', icon: 'none' })
			return false
		}
		return true
	}

	const save = async () => {
		if (!validate()) return
		let result
		if (deptForm.id) {
			result = await updateDeptApi({ id: deptForm.id, name: deptForm.name })
		} else {
			result = await addDeptApi({ name: deptForm.name })
		}
		if (result.code) {
			uni.showToast({ title: '操作成功', icon: 'success' })
			showDialog.value = false
			onClose()
			queryAll()
		} else {
			uni.showToast({ title: result.msg || '操作失败', icon: 'none' })
		}
	}

	const handleDelete = (row) => {
		uni.showModal({
			title: '提示',
			content: '此操作将永久删除该部门, 是否继续?',
			success: async (res) => {
				if (!res.confirm) return
				const result = await deleteDeptApi(row.id)
				if (result.code) {
					uni.showToast({ title: '删除成功', icon: 'success' })
					queryAll()
				} else {
					uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
				}
			}
		})
	}
</script>

<style scoped></style>
