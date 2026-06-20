/* js/technician.js — shared utilities untuk halaman teknisi */

const STATUS_LABEL_ASSIGN = {
  SCHEDULED: 'Terjadwal', EN_ROUTE: 'Dalam Perjalanan',
  ON_SITE: 'Di Lokasi', COMPLETED: 'Selesai', CANCELLED: 'Dibatalkan',
};

function techToast(msg, type) {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id='toast-container'; document.body.appendChild(c); }
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast-'+type : '');
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function techFmt(n)     { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function techFmtDate(d) {
  if (!d) return '-';
  const dt = d instanceof Date ? d : new Date(d);
  return dt.toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
}

function techStatusBadge(status) {
  const map = {
    SCHEDULED: 'badge-confirmed', EN_ROUTE: 'badge-en-route',
    ON_SITE: 'badge-on-site', COMPLETED: 'badge-completed', CANCELLED: 'badge-closed',
  };
  const pulse = ['EN_ROUTE','ON_SITE'].includes(status) ? 'animate-pulse-dot' : '';
  return `<span class="badge ${map[status]||'badge-closed'}"><span class="badge-dot ${pulse}"></span>${STATUS_LABEL_ASSIGN[status]||status}</span>`;
}

function renderTechTabBar(active) {
  return `<nav class="bottom-tab-bar">
    <button class="tab-item${active==='tasks'?' active':''}" onclick="window.location.href='assignments.html'">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      Tugas Saya
    </button>
    <button class="tab-item${active==='notif'?' active':''}" onclick="showTechNotif()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      Notifikasi
    </button>
  </nav>`;
}

function showTechNotif() {
  const s = Storage.getSession();
  if (!s) return;
  const notifs = Storage.getNotifications(s.id, 'technician');
  notifs.filter(n=>!n.is_read).forEach(n => Storage.markNotifRead(n.id));
  if (!notifs.length) { techToast('Tidak ada notifikasi.',''); return; }
  alert(notifs.slice(0,5).map(n => `• ${n.title}: ${n.message}`).join('\n'));
}

function requireTechAuth() {
  const s = Storage.getSession();
  if (s && s.role === 'TECHNICIAN') return s;
  window.location.replace('../login.html');
  return null;
}

window.TechUtils = { techToast, techFmt, techFmtDate, techStatusBadge, renderTechTabBar, showTechNotif, requireTechAuth };
