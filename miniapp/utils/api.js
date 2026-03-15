const BASE_URL = 'http://localhost:3000/api';

function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${wx.getStorageSync('token') || ''}`,
      },
      success: (res) => {
        if (res.statusCode >= 400) {
          reject(res.data);
          return;
        }
        resolve(res.data);
      },
      fail: reject,
    });
  });
}

async function loginTeacherDemo() {
  const res = await request('/auth/web-login', 'POST', {
    identifier: 'teacher1',
    password: '123456',
  });
  wx.setStorageSync('token', res.token);
  wx.setStorageSync('user', res.user);
  return res;
}

async function loginStudentWithWx() {
  const loginRes = await new Promise((resolve, reject) => {
    wx.login({ success: resolve, fail: reject });
  });

  const res = await request('/auth/wx-login', 'POST', {
    code: loginRes.code || `local_${Date.now()}`,
  });
  wx.setStorageSync('token', res.token);
  wx.setStorageSync('user', res.user);
  return res;
}

module.exports = { request, loginTeacherDemo, loginStudentWithWx };
