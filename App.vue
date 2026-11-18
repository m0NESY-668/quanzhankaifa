<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	page {
		background-color: #f5f6f8;
		color: #303133;
		font-size: 28rpx;
	}

	.page {
		padding: 20rpx;
	}

	.card {
		background-color: #ffffff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
	}

	.title-bar {
		font-size: 34rpx;
		font-weight: 600;
		color: #2c3e50;
		margin-bottom: 20rpx;
	}

	.filter-bar {
		background-color: #ffffff;
		border-radius: 16rpx;
		padding: 24rpx 24rpx 4rpx 24rpx;
		margin-bottom: 20rpx;
	}

	.form-item {
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.form-label {
		width: 170rpx;
		font-size: 28rpx;
		color: #606266;
		flex-shrink: 0;
	}

	.form-content {
		flex: 1;
		overflow: hidden;
	}

	.form-input {
		flex: 1;
		height: 72rpx;
		padding: 0 20rpx;
		background-color: #f5f6f8;
		border-radius: 10rpx;
		font-size: 28rpx;
		color: #303133;
	}

	.input-placeholder {
		color: #c0c4cc;
		font-size: 28rpx;
	}

	.picker-input {
		height: 72rpx;
		line-height: 72rpx;
		padding: 0 20rpx;
		background-color: #f5f6f8;
		border-radius: 10rpx;
		font-size: 28rpx;
		color: #303133;
	}

	.picker-text {
		color: #303133;
	}

	.picker-placeholder {
		color: #c0c4cc;
	}

	.btn {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 72rpx;
		padding: 0 28rpx;
		border-radius: 10rpx;
		font-size: 28rpx;
		color: #ffffff;
		background-color: #409eff;
		line-height: 1;
		margin: 0;
	}

	.btn::after {
		border: none;
	}

	.btn-sm {
		height: 56rpx;
		padding: 0 20rpx;
		font-size: 24rpx;
		border-radius: 8rpx;
	}

	.btn-primary {
		background-color: #409eff;
	}

	.btn-success {
		background-color: #67c23a;
	}

	.btn-warning {
		background-color: #e6a23c;
	}

	.btn-danger {
		background-color: #f56c6c;
	}

	.btn-info {
		background-color: #909399;
	}

	.btn-plain {
		background-color: #ffffff;
		color: #606266;
		border: 1rpx solid #dcdfe6;
	}

	.btn-block {
		width: 100%;
	}

	.toolbar {
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.toolbar .btn {
		margin-right: 20rpx;
	}

	.list-item {
		background-color: #ffffff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
	}

	.list-row {
		display: flex;
		margin-bottom: 12rpx;
		font-size: 28rpx;
	}

	.list-row:last-child {
		margin-bottom: 0;
	}

	.list-label {
		width: 180rpx;
		color: #909399;
		flex-shrink: 0;
	}

	.list-value {
		flex: 1;
		color: #303133;
		word-break: break-all;
	}

	.list-actions {
		display: flex;
		justify-content: flex-end;
		margin-top: 16rpx;
		border-top: 1rpx solid #f0f2f5;
		padding-top: 16rpx;
	}

	.list-actions .btn {
		margin-left: 16rpx;
	}

	.empty {
		text-align: center;
		color: #909399;
		font-size: 28rpx;
		padding: 80rpx 0;
	}

	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 8rpx;
	}

	.tag {
		display: inline-block;
		padding: 2rpx 16rpx;
		font-size: 24rpx;
		border-radius: 20rpx;
		background-color: #ecf5ff;
		color: #409eff;
	}
</style>
