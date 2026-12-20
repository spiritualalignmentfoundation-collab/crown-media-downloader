const MAX_BYTES = 300 * 1024 * 1024;
const BLOCKED_HOSTS = ['localhost', '127.0.0.1', '::1', '0.0.0.0'];
const ALLOWED_EXTENSIONS = /\.(mp4|m4v|mov|webm|mkv|avi|mp3|m4a|aac|wav|ogg|opus)(?:$|[?#])/i;

function safeFilename(url, contentType) {
  let name = 'crown-media-download';
  try {
    const last = new URL(url).pathname.split('/').filter(Boolean).pop();
    if (last) name = decodeURIComponent(last).replace(/[\r\n"\\/]/g, '_').slice(0, 120);
  } catch {}
  if (!/\.[a-z0-9]{2,5}$/i.test(name)) {
    const ext = contentType.includes('webm') ? '.webm' : contentType.includes('quicktime') ? '.mov' : contentType.includes('mpeg') ? '.mp3' : contentType.includes('audio') ? '.audio' : '.mp4';
    name += ext;
  }
  return name;
}

export async function onRequestGet({ request }) {
  const requestUrl = new URL(request.url);
  const raw = requestUrl.searchParams.get('url');
  if (!raw) return new Response('Missing media URL.', { status: 400 });
  let target;
  try { target = new URL(raw); } catch { return new Response('Invalid media URL.', { status: 400 }); }
  if (target.protocol !== 'https:' || target.username || target.password || BLOCKED_HOSTS.includes(target.hostname.toLowerCase()) || !ALLOWED_EXTENSIONS.test(target.pathname)) {
    return new Response('Only public HTTPS direct media-file URLs with supported file extensions are accepted.', { status: 400 });
  }
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(target.hostname)) {
    return new Response('Private network addresses are not allowed.', { status: 400 });
  }
  try {
    const upstream = await fetch(target.href, { method: 'GET', redirect: 'manual', headers: { 'User-Agent': 'CrownMediaDownloader/1.0' } });
    if (upstream.status >= 300 && upstream.status < 400) return new Response('The media host redirected the request. Redirected sources are not supported.', { status: 502 });
    if (!upstream.ok || !upstream.body) return new Response(`The media host returned HTTP ${upstream.status}.`, { status: 502 });
    const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!(contentType.startsWith('video/') || contentType.startsWith('audio/') || contentType === 'application/octet-stream')) {
      return new Response('The supplied URL did not return a recognized video or audio file.', { status: 415 });
    }
    const length = Number(upstream.headers.get('content-length') || 0);
    if (length && length > MAX_BYTES) return new Response('Files larger than 300 MB are not supported.', { status: 413 });
    const filename = safeFilename(target.href, contentType);
    const headers = new Headers({
      'Content-Type': contentType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    if (length) headers.set('Content-Length', String(length));
    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return new Response('Could not retrieve this media file. The host may block automated requests or require a session.', { status: 502 });
  }
}
