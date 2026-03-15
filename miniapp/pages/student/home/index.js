const { request, loginStudentWithWx } = require('../../../utils/api');
const echarts = require('echarts');

function buildRankOption(ranking) {
  return {
    color: ['#2f7ed8'],
    tooltip: { trigger: 'axis' },
    grid: { left: 16, right: 16, top: 28, bottom: 36, containLabel: true },
    xAxis: {
      type: 'category',
      data: ranking.xAxis || [],
      axisLabel: { interval: 0, rotate: 35 },
    },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: ranking.series || [], barMaxWidth: 28 }],
  };
}

function buildPieOption(items) {
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 8, left: 'center' },
    series: [
      {
        type: 'pie',
        radius: ['36%', '62%'],
        center: ['50%', '45%'],
        label: { formatter: '{b}\n{c}分' },
        data: items || [],
      },
    ],
  };
}

Page({
  data: {
    echarts,
    studentId: 0,
    classId: 1,
    lessonId: 101,
    lessonScore: 0,
    totalScore: 0,
    rank: 0,
    breakdown: [],
    rankEc: { lazyLoad: true },
    pieEc: { lazyLoad: true },
  },

  async onLoad() {
    try {
      const loginRes = await loginStudentWithWx();
      const studentId = loginRes.user.id;
      const userName = loginRes.user.name;
      this.setData({ studentId });

      const ranking = await request(`/stats/class/${this.data.classId}/overall-ranking`);
      const breakdownRes = await request(
        `/stats/student/${studentId}/breakdown?lessonId=${this.data.lessonId}`,
      );

      const idx = (ranking.xAxis || []).indexOf(userName);
      const lessonScore = (breakdownRes.items || []).reduce((sum, item) => sum + item.value, 0);

      this.setData({
        lessonScore,
        totalScore: idx >= 0 ? ranking.series[idx] : 0,
        rank: idx >= 0 ? idx + 1 : 0,
        breakdown: breakdownRes.items || [],
      });

      this.initRankChart(buildRankOption(ranking));
      this.initPieChart(buildPieOption(breakdownRes.items || []));
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' });
      console.error(err);
    }
  },

  initRankChart(option) {
    this.selectComponent('#rankChart').init((canvas, width, height, dpr) => {
      const chart = echarts.init(canvas, null, { width, height, devicePixelRatio: dpr });
      canvas.setChart(chart);
      chart.setOption(option);
      return chart;
    });
  },

  initPieChart(option) {
    this.selectComponent('#pieChart').init((canvas, width, height, dpr) => {
      const chart = echarts.init(canvas, null, { width, height, devicePixelRatio: dpr });
      canvas.setChart(chart);
      chart.setOption(option);
      return chart;
    });
  },
});
