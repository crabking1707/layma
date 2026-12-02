// Cloudflare Worker: proxy gọi API Layma và Link4m.
// KHÔNG đưa file này lên GitHub vì có chứa API key.

const LAYMA_TOKEN = '3436e80b8e2230be4a19c350ad0d2ad4';
const LINK4M_TOKEN = '69b0b29e9f192a135a24406f';
const ALLOW_ORIGIN = 'https://crabking1707.github.io';

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOW_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin'
    };
    const json = (obj, status) => new Response(JSON.stringify(obj), {
      status, headers: { ...cors, 'Content-Type': 'application/json' }
    });

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const origin = request.headers.get('Origin');
    if (origin && origin !== ALLOW_ORIGIN) return json({ status: 'error', message: 'Origin không được phép' }, 403);

    const q = new URL(request.url).searchParams;
    const svc = q.get('svc');
    const url = q.get('url') || '';
    if (!['layma', 'link4m'].includes(svc) || !/^https?:\/\//i.test(url)) {
      return json({ status: 'error', message: 'Tham số không hợp lệ' }, 400);
    }

    const api = svc === 'layma'
      ? 'https://api.layma.net/api/admin/shortlink/quicklink?tokenUser=' + LAYMA_TOKEN +
        '&format=json&url=' + encodeURIComponent(url) +
        '&link_du_phong=' + encodeURIComponent(q.get('backup') || url)
      : 'https://link4m.co/api-shorten/v2?api=' + LINK4M_TOKEN +
        '&url=' + encodeURIComponent(url);

    try {
      const r = await fetch(api);
      return new Response(await r.text(), {
        status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      return json({ status: 'error', message: 'Worker không gọi được API' }, 502);
    }
  }
};
