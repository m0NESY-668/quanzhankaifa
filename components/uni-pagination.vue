<template>
	<view class="pager" v-if="total > 0">
		<view class="pager-info">共 {{ total }} 条</view>
		<view class="pager-controls">
			<picker class="pager-size-picker" :range="sizeLabels" @change="onSizeChange">
				<view class="pager-size">{{ pageSize }} 条/页</view>
			</picker>
			<view class="pager-btn" :class="{ 'pager-disabled': currentPage <= 1 }" @click="prev">上一页</view>
			<view class="pager-page">{{ currentPage }} / {{ totalPages }}</view>
			<view class="pager-btn" :class="{ 'pager-disabled': currentPage >= totalPages }" @click="next">下一页</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'uniPagination',
		props: {
			currentPage: {
				type: Number,
				default: 1
			},
			pageSize: {
				type: Number,
				default: 10
			},
			total: {
				type: Number,
				default: 0
			},
			pageSizes: {
				type: Array,
				default () {
					return [5, 10, 20, 50, 100]
				}
			}
		},
		computed: {
			totalPages() {
				return Math.max(1, Math.ceil(this.total / this.pageSize))
			},
			sizeLabels() {
				return this.pageSizes.map((s) => s + ' 条/页')
			}
		},
		methods: {
			prev() {
				if (this.currentPage <= 1) return
				this.$emit('update:currentPage', this.currentPage - 1)
				this.$emit('current-change', this.currentPage - 1)
			},
			next() {
				if (this.currentPage >= this.totalPages) return
				this.$emit('update:currentPage', this.currentPage + 1)
				this.$emit('current-change', this.currentPage + 1)
			},
			onSizeChange(e) {
				const size = this.pageSizes[e.detail.value]
				this.$emit('update:pageSize', size)
				this.$emit('size-change', size)
			}
		}
	}
</script>

<style scoped>
	.pager {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 24rpx;
		background-color: #ffffff;
		border-radius: 16rpx;
		margin-bottom: 20rpx;
	}

	.pager-info {
		font-size: 26rpx;
		color: #909399;
	}

	.pager-controls {
		display: flex;
		align-items: center;
	}

	.pager-size-picker {
		margin-right: 16rpx;
	}

	.pager-size {
		font-size: 26rpx;
		color: #606266;
		padding: 8rpx 16rpx;
		background-color: #f5f6f8;
		border-radius: 8rpx;
	}

	.pager-btn {
		font-size: 26rpx;
		color: #409eff;
		padding: 8rpx 20rpx;
		background-color: #ecf5ff;
		border-radius: 8rpx;
	}

	.pager-disabled {
		color: #c0c4cc;
		background-color: #f5f6f8;
	}

	.pager-page {
		font-size: 26rpx;
		color: #606266;
		margin: 0 16rpx;
	}
</style>
