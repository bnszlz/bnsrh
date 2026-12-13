// EdgeOne Pages Function：代理 B站开播状态（浏览器直连 B站接口会被来源风控拦 403）
const MID = '67478861';
const HDR = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' };
export async function onRequest() {
  try {
    const r = await fetch('https://api.live.bilibili.com/room/v1/Room/getRoomInfoOld?mid=' + MID, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Referer': 'https://live.bilibili.com/'
      }
    });
    const j = await r.json();
    const d = (j && j.data) || {};
    return new Response(JSON.stringify({ live: d.liveStatus === 1, room: d.roomid || 0, title: d.title || '' }), { headers: HDR });
  } catch (e) {
    return new Response(JSON.stringify({ live: false, error: 'upstream' }), { status: 200, headers: HDR });
  }
}
