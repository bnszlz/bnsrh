// EdgeOne Pages Function：代理 DD373 剑灵怀旧服·神石在售报价比例（浏览器直连会被跨域/风控拦）
// 上游为服务端直出 HTML，按「比例最佳」排序页解析；失败返回 ok:false，前端走兜底文案
const LIST = 'https://www.dd373.com/s-d5gqt8-0-0-0-0-0-0-0-0-0-0-1-0-5-0.html';
const HDR = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' };
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

export async function onRequest() {
  try {
    const r = await fetch(LIST, { headers: { 'User-Agent': UA, 'Referer': 'https://www.dd373.com/' } });
    const html = await r.text();
    const blocks = html.split('goods-list-item').slice(1);
    const items = [];
    for (const b of blocks) {
      const href = (b.match(/href="(\/detail-[^"]+)"/) || [])[1];
      const qty = b.match(/(\d+)神石=([0-9.]+)元/);
      const region = (b.match(/game-qufu-value[^>]*>\s*<a[^>]*>([^<]+)</) || [])[1];
      const perYuan = (b.match(/1元=([0-9.]+)神石/) || [])[1];
      const perStone = (b.match(/1神石=([0-9.]+)元/) || [])[1];
      if (!qty || !perYuan) continue;
      items.push({
        qty: qty[1],
        price: qty[2],
        region: (region || '').trim(),
        perYuan,
        perStone: perStone || '',
        url: href ? 'https://www.dd373.com' + href : ''
      });
    }
    if (!items.length) return new Response(JSON.stringify({ ok: false, error: 'empty' }), { status: 200, headers: HDR });
    // 1 元能换到的神石越多，比例越优
    items.sort((a, b) => parseFloat(b.perYuan) - parseFloat(a.perYuan));
    const best = items[0];
    return new Response(JSON.stringify({ ok: true, source: 'DD373', updated: Date.now(), best, items: items.slice(0, 6) }), { headers: HDR });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'upstream' }), { status: 200, headers: HDR });
  }
}
