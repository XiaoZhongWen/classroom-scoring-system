(function attachScoringApp(window) {
  const API_BASE = 'http://localhost:3000/api';
  const SESSION_KEY = 'classroom_scoring_auth';

  function readSession() {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (_error) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }

  function writeSession(session) {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    window.sessionStorage.removeItem(SESSION_KEY);
  }

  async function api(url, options = {}) {
    const session = readSession();
    const response = await window.fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message =
        typeof payload === 'string'
          ? payload
          : payload.message || payload.error || '系统暂时无法完成这次请求';
      throw new Error(message);
    }

    return payload;
  }

  async function login(identifier, password) {
    const result = await api('/auth/web-login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    writeSession(result);
    return result;
  }

  function requireAuth(role, loginPath = './index.html') {
    const session = readSession();
    if (!session?.token || !session?.user) {
      window.location.href = loginPath;
      throw new Error('登录状态已失效，请重新进入系统');
    }

    if (role && session.user.role !== role) {
      window.location.href = loginPath;
      throw new Error('当前账号与页面角色不匹配');
    }

    return session;
  }

  function createToast() {
    const toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
    return toast;
  }

  let toastNode = null;

  function showToast(message) {
    toastNode = toastNode || createToast();
    toastNode.textContent = message;
    toastNode.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toastNode.classList.remove('show');
    }, 2200);
  }

  window.ScorerApp = {
    api,
    login,
    readSession,
    writeSession,
    clearSession,
    requireAuth,
    showToast,
    API_BASE,
  };
})(window);
