const input = document.getElementById('media-url');
const button = document.getElementById('open-btn');
const message = document.getElementById('message');

button.addEventListener('click', () => {
  const raw = input.value.trim();
  let parsed;
  try { parsed = new URL(raw); } catch {
    message.textContent = 'Please enter a valid full URL beginning with https:// or http://.';
    return;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    message.textContent = 'Only standard HTTP and HTTPS links are supported.';
    return;
  }
  window.open(parsed.href, '_blank', 'noopener,noreferrer');
  message.textContent = 'The link has been opened in a new tab. If it is a direct media file, your browser or the hosting site will handle it.';
});

document.getElementById('year').textContent = new Date().getFullYear();

async function loadStats() {
  try {
    const response = await fetch('/api/visit', { method: 'POST' });
    if (!response.ok) throw new Error('Stats unavailable');
    const data = await response.json();
    document.getElementById('visitor-count').textContent =
      Number.isFinite(data.total) ? data.total.toLocaleString() : '—';
  } catch {
    document.getElementById('visitor-count').textContent = '—';
  }
}
loadStats();
