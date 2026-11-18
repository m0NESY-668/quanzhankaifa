<template>
	<view class="page">
		<view class="title-bar">学员信息统计</view>

		<view class="card">
			<view class="chart-box">
				<qiun-data-charts type="column" :chartData="countChartData" :opts="columnOpts" />
			</view>
		</view>

		<view class="card">
			<view class="chart-box">
				<qiun-data-charts type="ring" :chartData="degreeChartData" :opts="ringOpts" />
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryStudentCountDataApi, queryStudentDegreeDataApi } from '@/api/report'

	const countChartData = ref({})
	const degreeChartData = ref({})

	const columnOpts = {
		title: { name: '班级人数统计', fontSize: 16, color: '#2c3e50' },
		legend: { show: false },
		color: ['#dd5f85'],
		extra: { column: { type: 'group', width: 24, activeBgColor: '#000000', activeBgOpacity: 0.08 } }
	}

	const ringOpts = {
		title: { name: '学员学历统计', fontSize: 16, color: '#2c3e50' },
		legend: { show: true, position: 'bottom' },
		extra: {
			pie: {
				ringWidth: 40,
				activeOpacity: 0.5,
				offsetAngle: 0,
				labelWidth: 15,
				border: true,
				borderWidth: 3,
				borderColor: '#FFFFFF'
			}
		}
	}

	onLoad(() => {
		loadStudentCountChart()
		loadDegreeChart()
	})

	const loadStudentCountChart = async () => {
		const result = await queryStudentCountDataApi()
		if (result.code) {
			countChartData.value = {
				categories: result.data.clazzList,
				series: [{ name: '人数', data: result.data.dataList }]
			}
		}
	}

	const loadDegreeChart = async () => {
		const result = await queryStudentDegreeDataApi()
		if (result.code) {
			degreeChartData.value = {
				series: [{ data: result.data }]
			}
		}
	}
</script>

<style scoped>
	.chart-box {
		width: 100%;
		height: 520rpx;
	}
</style>
