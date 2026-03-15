const echarts = require('echarts');
const { request, loginTeacherDemo } = require('../../../utils/api');

function buildBarOption(ranking) {
  return {
    color: ['#1976d2'],
    tooltip: { trigger: 'axis' },
    grid: { left: 16, right: 16, top: 24, bottom: 36, containLabel: true },
    xAxis: {
      type: 'category',
      data: ranking.xAxis || [],
      axisLabel: { interval: 0, rotate: 30 },
    },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: ranking.series || [], barMaxWidth: 26 }],
  };
}

Page({
  rankChart: null,
  data: {
    echarts,
    classId: 1,
    lessonId: 101,
    lessonTitle: '数学-第1课时',
    students: [],
    rankEc: { lazyLoad: true },
    filterIndex: 0,
    filterOptions: [
      { label: '总分', code: '' },
      { label: '积极回答', code: 'active_answer' },
      { label: '课堂练习正确', code: 'classwork_correct' },
      { label: '作业正确', code: 'homework_correct' },
      { label: '作业完成度', code: 'homework_completion' },
    ],
    currentFilterLabel: '总分',
  },

  async onLoad() {
    try {
      await loginTeacherDemo();
      await this.refreshAll();
    } catch (err) {
      wx.showToast({ title: '登录失败', icon: 'none' });
      console.error(err);
    }
  },

  async refreshAll() {
    await Promise.all([this.loadStudents(), this.loadRankingChart()]);
  },

  async loadStudents() {
    const res = await request(`/classes/${this.data.classId}/students`);
    this.setData({ students: res.students || [] });
  },

  async loadRankingChart() {
    const current = this.data.filterOptions[this.data.filterIndex];
    const query = current.code ? `?scoreItemCode=${current.code}` : '';
    const ranking = await request(`/stats/class/${this.data.classId}/overall-ranking${query}`);
    const option = buildBarOption(ranking);
    if (this.rankChart) {
      this.rankChart.setOption(option, true);
      return;
    }
    this.initRankChart(option);
  },

  initRankChart(option) {
    this.selectComponent('#rankChart').init((canvas, width, height, dpr) => {
      const chart = echarts.init(canvas, null, { width, height, devicePixelRatio: dpr });
      canvas.setChart(chart);
      chart.setOption(option);
      this.rankChart = chart;
      return chart;
    });
  },

  onFilterChange(e) {
    const filterIndex = Number(e.detail.value);
    const currentFilterLabel = this.data.filterOptions[filterIndex].label;
    this.setData({ filterIndex, currentFilterLabel });
    this.loadRankingChart();
  },

  async quickAdd(e) {
    const { id, code, score } = e.currentTarget.dataset;
    try {
      await request('/scores/record', 'POST', {
        classId: this.data.classId,
        lessonId: this.data.lessonId,
        studentId: id,
        scoreItemCode: code,
        score,
        quantity: 1,
        remark: '小程序快捷加分',
      });

      wx.showToast({ title: '已加分', icon: 'success' });
      await this.refreshAll();
    } catch (err) {
      wx.showToast({ title: '加分失败', icon: 'none' });
      console.error(err);
    }
  },
});
