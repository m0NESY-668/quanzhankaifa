<template>
	<view v-if="visible" class="modal-mask">
		<view class="modal">
			<view class="modal-header">
				<text class="modal-title">{{ title }}</text>
				<text class="modal-close" @click="close">✕</text>
			</view>
			<scroll-view scroll-y class="modal-body">
				<slot></slot>
			</scroll-view>
			<view class="modal-footer">
				<view class="btn btn-plain btn-sm modal-btn" @click="cancel">{{ cancelText }}</view>
				<view class="btn btn-primary btn-sm modal-btn" @click="confirm">{{ confirmText }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'uniFormModal',
		props: {
			visible: {
				type: Boolean,
				default: false
			},
			title: {
				type: String,
				default: ''
			},
			confirmText: {
				type: String,
				default: '保存'
			},
			cancelText: {
				type: String,
				default: '取消'
			}
		},
		methods: {
			close() {
				this.$emit('update:visible', false)
				this.$emit('cancel')
			},
			cancel() {
				this.$emit('update:visible', false)
				this.$emit('cancel')
			},
			confirm() {
				this.$emit('confirm')
			}
		}
	}
</script>

<style scoped>
	.modal-mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 999;
	}

	.modal {
		width: 88%;
		max-height: 82vh;
		background-color: #ffffff;
		border-radius: 20rpx;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 30rpx;
		border-bottom: 1rpx solid #f0f2f5;
	}

	.modal-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #2c3e50;
	}

	.modal-close {
		font-size: 32rpx;
		color: #909399;
		padding: 0 10rpx;
	}

	.modal-body {
		flex: 1;
		padding: 30rpx;
		max-height: 60vh;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		padding: 20rpx 30rpx;
		border-top: 1rpx solid #f0f2f5;
	}

	.modal-btn {
		margin-left: 20rpx;
		min-width: 140rpx;
	}
</style>
