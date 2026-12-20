const input = document.getElementById('media-url');
const button = document.getElementById('download-btn');
const message = document.getElementById('message');

button.addEventListener('click', () => {
  const raw = input.value.trim();
  let parsed;
  try { parsed = new URL(raw); } catch {
    message.textContent = 'Enter a valid full URL beginning with https://.';
    return;
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    message.textContent = 'For safety, enter a public HTTPS media-file link without a username or password.';
    return;
  }
  const blockedHosts = ['youtube.com','youtu.be','googlevideo.com','instagram.com','facebook.com','tiktok.com','x.com','twitter.com'];
  if (blockedHosts.some(host => parsed.hostname === host || parsed.hostname.endsWith('.' + host))) {
    message.textContent = 'This link is a platform page, not a direct media file. This version supports direct public media-file URLs only.';
    return;
  }
  button.disabled = true;
  button.textContent = 'Preparing…';
  message.textContent = 'Requesting the media file. If the host permits access and returns a video/audio file, your download should begin.';
  const downloadUrl = '/api/download?url=' + encodeURIComponent(parsed.href);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => {
    button.disabled = false;
    button.innerHTML = 'Download file <span>↓</span>';
    message.textContent = 'If no download started, the host may block server access, require a session, or not provide a direct media file.';
  }, 1800);
});

document.getElementById('year').textContent = new Date().getFullYear();
async function loadStats() {
  try {
    const response = await fetch('/api/visit', { method: 'POST' });
    if (!response.ok) throw new Error('Stats unavailable');
    const data = await response.json();
    document.getElementById('visitor-count').textContent = Number.isFinite(data.total) ? data.total.toLocaleString() : '—';
  } catch { document.getElementById('visitor-count').textContent = '—'; }
}
loadStats();
