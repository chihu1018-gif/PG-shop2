const API = {
  async req(method, url, body, isForm = false) {
    const opts = { method, credentials: 'same-origin', headers: {} };
    if (body && !isForm) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    } else if (body && isForm) {
      opts.body = body;
    }
    const res = await fetch('/api' + url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
    return data;
  },
  get(url) { return this.req('GET', url); },
  post(url, body) { return this.req('POST', url, body); },
  put(url, body) { return this.req('PUT', url, body); },
  del(url) { return this.req('DELETE', url); },
  postForm(url, fd) { return this.req('POST', url, fd, true); },
  usd(cents) { return '$' + ((Number(cents || 0)) / 100).toFixed(2); }
};
