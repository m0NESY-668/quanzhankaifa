<template>
	<view class="page">
		<view class="title-bar">日志管理</view>

		<view v-if="tableData.length === 0" class="empty">暂无数据</view>
		<view class="list-item" v-for="row in tableData" :key="row.id">
			<view class="list-row">
				<text class="list-label">操作人</text>
				<text class="list-value">{{ row.operateEmpName }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">操作时间</text>
				<text class="list-value">{{ row.operateTime }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">类名</text>
				<text class="list-value">{{ row.className }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">方法名</text>
				<text class="list-value">{{ row.methodName }}</text>
			</view>
			<view class="list-row">
				<text class="list-label">操作耗时(ms)</text>
				<text class="list-value">{{ row.costTime }}</text>
			</view>
			<view class="list-row" @click="toggleParams(row.id)">
				<text class="list-label">请求参数</text>
				<text class="list-value">
					{{ expandedId === row.id ? row.methodParams : shorten(row.methodParams) }}
				</text>
			</view>
			<view class="list-row">
				<text class="list-label">返回值</text>
				<text class="list-value">{{ row.returnValue }}</text>
			</view>
		</view>

		<uni-pagination
			v-model:current-page="pagination.currentPage"
			v-model:page-size="pagination.pageSize"
			:total="pagination.total"
			:page-sizes="[10, 15, 20, 50, 100]"
			@current-change="queryPage"
			@size-change="onSizeChange"
		/>
	</view>
</template>

<script setup>
	import { ref, reactive } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryPageApi } from '@/api/log'
	import UniPagination from '@/components/uni-pagination.vue'

	const tableData = ref([])
	const pagination = reactive({ currentPage: 1, pageSize: 15, total: 0 })
	const expandedId = ref('')

	onLoad(() => {
		queryPage()
	})

	const queryPage = async () => {
		const result = await queryPageApi(pagination.currentPage, pagination.pageSize)
		if (result.code) {
			tableData.value = result.data.rows
			pagination.total = result.data.total
			expandedId.value = ''
		}
	}

	const onSizeChange = (size) => {
		pagination.pageSize = size
		pagination.currentPage = 1
		queryPage()
	}

	const shorten = (text) => {
		if (!text) return ''
		return text.length > 30 ? text.substring(0, 30) + '...' : text
	}

	const toggleParams = (id) => {
		expandedId.value = expandedId.value === id ? '' : id
	}
</script>

<style scoped></style>
