<template>
	<view class="page">
		<view class="title-bar">员工信息统计</view>

		<view class="card">
			<view class="chart-box">
				<qiun-data-charts type="column" :chartData="jobChartData" :opts="columnOpts" />
			</view>
		</view>

		<view class="card">
			<view class="chart-box">
				<qiun-data-charts type="ring" :chartData="genderChartData" :opts="ringOpts" />
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { queryEmpJobDataApi, queryEmpGenderDataApi } from '@/api/report'

	const jobChartData = ref({})
	const genderChartData = ref({})

	const columnOpts = {
		title: { name: '员工职位统计', fontSize: 16, color: '#2c3e50' },
		legend: { show: false },
		color: ['#dd5f85'],
		extra: { column: { type: 'group', width: 24, activeBgColor: '#000000', activeBgOpacity: 0.08 } }
	}

	const ringOpts = {
		title: { name: '员工性别统计', fontSize: 16, color: '#2c3e50' },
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
		loadJobChart()
		loadGenderChart()
	})

	const loadJobChart = async () => {
		const result = await queryEmpJobDataApi()
		if (result.code) {
			jobChartData.value = {
				categories: result.data.jobList,
				series: [{ name: '人数', data: result.data.dataList }]
			}
		}
	}

	const loadGenderChart = async () => {
		const result = await queryEmpGenderDataApi()
		if (result.code) {
			genderChartData.value = {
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
