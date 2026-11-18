<template>
	<view class="page">
		<view class="header">
			<view class="header-title">Tlias智能学习辅助系统</view>
		</view>

		<image class="banner" src="/static/index.png" mode="widthFix" />

		<view class="menu-grid">
			<view class="menu-item" v-for="item in menus" :key="item.path" @click="go(item.path)">
				<view class="menu-icon" :style="{ backgroundColor: item.color }">{{ item.icon }}</view>
				<text class="menu-text">{{ item.name }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
	const menus = [
		{ name: '班级管理', path: '/pages/clazz/index', icon: '班', color: '#409eff' },
		{ name: '学员管理', path: '/pages/stu/index', icon: '学', color: '#67c23a' },
		{ name: '部门管理', path: '/pages/dept/index', icon: '部', color: '#e6a23c' },
		{ name: '员工管理', path: '/pages/emp/index', icon: '员', color: '#f56c6c' },
		{ name: '日志管理', path: '/pages/log/index', icon: '志', color: '#909399' },
		{ name: '员工统计', path: '/pages/report/emp/index', icon: '统', color: '#9c27b0' },
		{ name: '学员统计', path: '/pages/report/stu/index', icon: '计', color: '#00aaa0' }
	]

	const go = (path) => {
		uni.navigateTo({ url: path })
	}
</script>

<style scoped>
	.header {
		background-image: linear-gradient(to right, #00547d, #007fa4, #00aaa0, #00d072, #a8eb12);
		padding: 40rpx 30rpx;
		border-radius: 16rpx;
		margin-bottom: 20rpx;
	}

	.header-title {
		color: #ffffff;
		font-size: 40rpx;
		font-weight: bold;
	}

	.banner {
		width: 100%;
		border-radius: 16rpx;
		margin-bottom: 20rpx;
	}

	.menu-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}

	.menu-item {
		width: 31.5%;
		background-color: #ffffff;
		border-radius: 16rpx;
		padding: 30rpx 0;
		margin-bottom: 20rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
	}

	.menu-icon {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		color: #ffffff;
		font-size: 34rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 16rpx;
	}

	.menu-text {
		font-size: 26rpx;
		color: #303133;
	}
</style>
