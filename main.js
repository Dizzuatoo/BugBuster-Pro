/* js/main.js — shared utilities + per-page init for customer pages.
 * Dibaca setelah data.js, storage.js, validation.js.
 */

// ── Currency & Date helpers ──────────────────────────────────────────────
function fmt(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function fmtDate(d) {
  if (!d) return '-';
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}
function fmtDateTime(d) {
  if (!d) return '-';
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ── Auth helpers ──────────────────────────────────────────────────────────
function requireAuth(role) {
  const s = Storage.getSession();
  if (!s) { window.location.replace('login.html'); return null; }
  if (role && s.role !== role) { window.location.replace('login.html'); return null; }
  return s;
}

function getSession() { return Storage.getSession(); }

// ── Toast ─────────────────────────────────────────────────────────────────
function toast(msg, type, duration) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast-' + type : '');
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => { el.remove(); }, duration || 3500);
}

// ── Status label & badge ──────────────────────────────────────────────────
const STATUS_LABEL = {
  PENDING: 'Menunggu', CONFIRMED: 'Dikonfirmasi', ASSIGNED: 'Ditugaskan',
  EN_ROUTE: 'Dalam Perjalanan', ON_SITE: 'Di Lokasi', COMPLETED: 'Selesai',
  CLOSED: 'Ditutup', CANCELLED: 'Dibatalkan',
  AVAILABLE: 'Tersedia', BUSY: 'Sedang Bertugas', OFF_DUTY: 'Tidak Aktif',
};
const STATUS_CLASS = {
  PENDING: 'badge-pending', CONFIRMED: 'badge-confirmed', ASSIGNED: 'badge-assigned',
  EN_ROUTE: 'badge-en-route', ON_SITE: 'badge-on-site', COMPLETED: 'badge-completed',
  CLOSED: 'badge-closed', CANCELLED: 'badge-cancelled',
  AVAILABLE: 'badge-available', BUSY: 'badge-busy', OFF_DUTY: 'badge-off-duty',
};
const STATUS_PULSE = ['EN_ROUTE', 'ON_SITE'];

function statusBadge(status) {
  const cls  = STATUS_CLASS[status] || 'badge-closed';
  const lbl  = STATUS_LABEL[status] || status;
  const pulse = STATUS_PULSE.includes(status) ? 'animate-pulse-dot' : '';
  return `<span class="badge ${cls}"><span class="badge-dot ${pulse}"></span>${Storage.esc(lbl)}</span>`;
}

// ── Booking ID badge ──────────────────────────────────────────────────────
function idBadge(id) {
  const valid = Storage.validBookingId(id);
  return `<span class="text-mono" style="letter-spacing:.05em">${Storage.esc(id)}</span>` +
    (valid ? ` <span class="badge badge-completed" style="font-size:.65rem">✓ Terverifikasi</span>` : '');
}

// ── BottomTabBar (5 tab customer) ─────────────────────────────────────────
function renderBottomTabBar(active) {
  const tabs = [
    { key: 'home',      label: 'Beranda',   href: 'index.html',       icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
    { key: 'history',   label: 'Riwayat',   href: 'my-bookings.html', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>' },
    { key: 'book',      label: '',          href: 'services.html',    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>', raised: true },
    { key: 'notif',     label: 'Notifikasi',href: '#notif',           icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' },
    { key: 'profile',   label: 'Profil',    href: '#profile',         icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
  ];
  const s = Storage.getSession();
  const notifCount = s ? Storage.getNotifications(s.id, 'customer').filter(n => !n.is_read).length : 0;

  return `<nav class="bottom-tab-bar" role="navigation" aria-label="Menu utama">
    ${tabs.map(t => {
      if (t.raised) return `<button class="tab-item tab-item-raised" onclick="window.location.href='${t.href}'" aria-label="Pesan layanan">${t.icon}</button>`;
      const isActive = active === t.key;
      const badge = t.key === 'notif' && notifCount > 0 ? `<span class="tab-badge">${notifCount > 9 ? '9+' : notifCount}</span>` : '';
      const onclick = t.href.startsWith('#') ? `onclick="${t.key === 'profile' ? 'handleProfileTab()' : 'handleNotifTab()'}"` : `onclick="window.location.href='${t.href}'"`;
      return `<button class="tab-item${isActive ? ' active' : ''}" ${onclick} aria-label="${t.label}">${t.icon}${badge}<span>${t.label}</span></button>`;
    }).join('')}
  </nav>`;
}

function handleProfileTab() {
  const s = Storage.getSession();
  if (!s) { window.location.href = 'login.html'; return; }
  const actions = [
    { label: 'Riwayat Booking', href: 'my-bookings.html' },
    { label: 'Track Booking', href: 'track.html' },
  ];
  const msg = `Halo, ${s.full_name}!\n\nPilih tindakan:`;
  const choice = actions.find(a => confirm(a.label));
  if (choice) window.location.href = choice.href;
  else if (confirm('Keluar dari akun?')) { Storage.logout(); window.location.href = 'login.html'; }
}

function handleNotifTab() {
  const s = Storage.getSession();
  if (!s) { window.location.href = 'login.html'; return; }
  const notifs = Storage.getNotifications(s.id, 'customer');
  if (notifs.length === 0) { toast('Tidak ada notifikasi.', '', 2000); return; }
  const unread = notifs.filter(n => !n.is_read);
  unread.forEach(n => Storage.markNotifRead(n.id));
  const latest = notifs.slice(0, 3).map(n => `• ${n.title}: ${n.message}`).join('\n');
  alert(latest + (notifs.length > 3 ? `\n\n...dan ${notifs.length - 3} notifikasi lainnya.` : ''));
}

// ── Navbar (desktop customer) ─────────────────────────────────────────────
function renderNavbar(active) {
  const s = Storage.getSession();
  const isCustomer = s && s.role === 'CUSTOMER';
  const links = [
    { key: 'home',     label: 'Beranda',    href: 'index.html' },
    { key: 'services', label: 'Layanan',    href: 'services.html' },
    { key: 'track',    label: 'Track Order', href: 'track.html' },
    { key: 'feedback', label: 'Ulasan',     href: 'feedback-all.html' },
    ...(isCustomer ? [{ key: 'history', label: 'Riwayat', href: 'my-bookings.html' }] : []),
  ];
  const authPart = !s
    ? `<a href="login.html" class="btn-primary" style="padding:.5rem 1rem;font-size:.875rem">Masuk</a>`
    : `<button class="btn-ghost" style="padding:.375rem .875rem;font-size:.875rem" onclick="Storage.logout();window.location.href='login.html'">Keluar</button>`;
  return `<nav class="navbar">
    <div class="navbar-inner">
      <a href="index.html" class="navbar-brand">Bugbuster<span>Pro</span></a>
      <div class="navbar-spacer" style="display:flex;gap:.25rem;align-items:center">
        ${links.map(l=>`<a href="${l.href}" class="navbar-link${active===l.key?' active':''}">${l.label}</a>`).join('')}
      </div>
      <div style="display:flex;gap:.75rem;align-items:center">${authPart}</div>
    </div>
  </nav>`;
}

// ── Page init helpers ─────────────────────────────────────────────────────
function initPage(opts) {
  // opts: { navActive, tabActive, requireRole }
  if (opts.requireRole) { if (!requireAuth(opts.requireRole)) return null; }
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.innerHTML = renderNavbar(opts.navActive);
  const tabBar = document.getElementById('bottom-tab-bar');
  if (tabBar) tabBar.innerHTML = renderBottomTabBar(opts.tabActive);
  // Retrigger fade-in on each page load by cycling the class
  const fadeEl = document.querySelector('main[class*="animate-fade-in"], .animate-fade-in');
  if (fadeEl) {
    fadeEl.classList.remove('animate-fade-in');
    void fadeEl.offsetWidth;
    fadeEl.classList.add('animate-fade-in');
  }
  return Storage.getSession();
}

// ── Service icon renderer ─────────────────────────────────────────────────
function renderSvcIcon(serviceId, size) {
  const paths = (BB_DATA.SERVICE_ICONS && BB_DATA.SERVICE_ICONS[serviceId]) || '';
  const s = size || '1.75rem';
  return `<div style="width:3rem;height:3rem;border-radius:50%;background:var(--teal-50);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--teal-500)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:${s};height:${s}">${paths}</svg></div>`;
}

// ── Service type rendering ────────────────────────────────────────────────
function renderServiceCard(st, selectable, qty) {
  const price = fmt(st.base_price);
  const dur   = st.duration_min >= 60 ? Math.floor(st.duration_min/60) + ' jam' + (st.duration_min%60?' '+st.duration_min%60+' mnt':'') : st.duration_min + ' menit';
  const ecoTag = st.category === 'khusus' ? '<span class="badge badge-confirmed" style="margin-top:.5rem">Khusus</span>' : '';
  return `
  <div class="card card-interactive service-card" data-id="${st.id}" onclick="toggleService('${st.id}')">
    <div style="display:flex;align-items:flex-start;gap:.75rem">
      ${renderSvcIcon(st.id)}
      <div style="flex:1">
        <div class="h4">${Storage.esc(st.name)}</div>
        <div class="text-secondary" style="font-size:.8125rem;margin-bottom:.5rem">${Storage.esc(st.description)}</div>
        <div style="display:flex;gap:.75rem;align-items:center;flex-wrap:wrap">
          <span style="font:600 1rem var(--font-heading);color:var(--teal-600)">${price}</span>
          <span class="text-muted" style="font-size:.8125rem"><svg style="width:1em;height:1em;vertical-align:-.125em;display:inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg> ${dur}</span>
          ${st.follow_up_rule ? `<span class="text-muted" style="font-size:.8125rem"><svg style="width:1em;height:1em;vertical-align:-.125em;display:inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/></svg> Follow-up: ${st.follow_up_rule}</span>` : ''}
          ${ecoTag}
        </div>
      </div>
      ${selectable ? `<div class="service-select-indicator" style="width:1.5rem;height:1.5rem;border-radius:50%;border:2px solid var(--warm-gray-200);flex-shrink:0;display:flex;align-items:center;justify-content:center;margin-top:.25rem"></div>` : ''}
    </div>
    ${selectable && qty > 0 ? `<div class="service-qty-row" style="display:flex;align-items:center;gap:.75rem;margin-top:.875rem;padding-top:.75rem;border-top:1px solid var(--warm-gray-100)" onclick="event.stopPropagation()">
      <span style="font-size:.875rem;color:var(--warm-gray-600)">Jumlah:</span>
      <button class="btn-ghost" style="padding:.25rem .625rem;font-size:1rem;line-height:1" onclick="changeQty('${st.id}',-1)">−</button>
      <span class="qty-display" style="font:600 1rem var(--font-heading);min-width:1.5rem;text-align:center">${qty}</span>
      <button class="btn-ghost" style="padding:.25rem .625rem;font-size:1rem;line-height:1" onclick="changeQty('${st.id}',1)">+</button>
    </div>` : ''}
  </div>`;
}

window.Main = { fmt, fmtDate, fmtDateTime, requireAuth, getSession, toast, statusBadge, idBadge, renderBottomTabBar, renderNavbar, initPage, renderServiceCard, renderSvcIcon, STATUS_LABEL, STATUS_CLASS };
