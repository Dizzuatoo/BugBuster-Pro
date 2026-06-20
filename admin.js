/* js/admin.js — Command Center SPA-like router + 8 views (§12.4)
 * Role gating: COORDINATOR vs MANAGER — enforced in UI (hidden) AND Storage layer (defense-in-depth, §9.1).
 * Tidak ada localStorage langsung — semua lewat Storage methods.
 */

// ── Session ────────────────────────────────────────────────────────────────
const currentUser = Storage.getSession();
if (!currentUser || !['COORDINATOR','MANAGER'].includes(currentUser.role)) {
  window.location.replace('login.html');
}

// ── Heroicons SVG constants ───────────────────────────────────────────────
const _svg = (d, style='') =>
  `<svg style="width:1.125em;height:1.125em;vertical-align:-.2em;flex-shrink:0${style?';'+style:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const ADMIN_IC = {
  dashboard:   _svg('<path d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/>'),
  bookings:    _svg('<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>'),
  schedule:    _svg('<path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/>'),
  reports:     _svg('<path d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z"/>'),
  inventory:   _svg('<path d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"/>'),
  technicians: _svg('<path d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/>'),
  analytics:   _svg('<path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"/>'),
  auditLog:    _svg('<path d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"/>'),
};

// Inline icons for template strings
const IC_USER   = _svg('<path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"/>', 'width:1em;height:1em');
const IC_CAL    = _svg('<path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/>', 'width:1em;height:1em');
const IC_PIN    = _svg('<path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/>', 'width:1em;height:1em');
const IC_ROTATE = _svg('<path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>', 'width:1em;height:1em');
const IC_WRENCH = _svg('<path d="M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z"/><path d="M4.867 19.125h.008v.008h-.008v-.008Z"/>', 'width:1em;height:1em');

// ── View registry (§12.4) ─────────────────────────────────────────────────
const VIEWS = {
  dashboard:   { render: vDashboard,   label: 'Dashboard',           ic: ADMIN_IC.dashboard,   roles: ['COORDINATOR','MANAGER'] },
  bookings:    { render: vBookings,    label: 'Booking Management',  ic: ADMIN_IC.bookings,    roles: ['COORDINATOR','MANAGER'] },
  schedule:    { render: vSchedule,    label: 'Penjadwalan',         ic: ADMIN_IC.schedule,    roles: ['COORDINATOR','MANAGER'] },
  reports:     { render: vReports,     label: 'Laporan Layanan',     ic: ADMIN_IC.reports,     roles: ['COORDINATOR','MANAGER'] },
  inventory:   { render: vInventory,   label: 'Inventory',           ic: ADMIN_IC.inventory,   roles: ['COORDINATOR','MANAGER'] },
  technicians: { render: vTechnicians, label: 'Manajemen Teknisi',   ic: ADMIN_IC.technicians, roles: ['MANAGER'] },             // Manager only
  analytics:   { render: vAnalytics,   label: 'Analytics',           ic: ADMIN_IC.analytics,   roles: ['COORDINATOR','MANAGER'] },
  auditLog:    { render: vAuditLog,    label: 'Audit Log',           ic: ADMIN_IC.auditLog,    roles: ['COORDINATOR','MANAGER'] },
};

let currentView = 'dashboard';

// ── Helpers ───────────────────────────────────────────────────────────────
function ccFmt(n)     { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function ccDate(d)    {
  if (!d) return '-';
  const dt = d instanceof Date ? d : new Date(d);
  return dt.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
}
function ccDateTime(d) {
  if (!d) return '-';
  const dt = d instanceof Date ? d : new Date(d);
  return dt.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function adminToast(msg, type) {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id='toast-container'; document.body.appendChild(c); }
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast-'+type : '');
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function isManager() { return currentUser.role === 'MANAGER'; }

const STATUS_LABEL = {
  PENDING:'Menunggu', CONFIRMED:'Dikonfirmasi', ASSIGNED:'Ditugaskan',
  EN_ROUTE:'Dalam Perjalanan', ON_SITE:'Di Lokasi', COMPLETED:'Selesai',
  CLOSED:'Ditutup', CANCELLED:'Dibatalkan',
};
function statusBadge(status) {
  const map = {
    PENDING:'badge-pending', CONFIRMED:'badge-confirmed', ASSIGNED:'badge-assigned',
    EN_ROUTE:'badge-en-route', ON_SITE:'badge-on-site', COMPLETED:'badge-completed',
    CLOSED:'badge-closed', CANCELLED:'badge-cancelled',
  };
  const pulse = ['EN_ROUTE','ON_SITE'].includes(status) ? 'animate-pulse-dot' : '';
  return `<span class="badge ${map[status]||'badge-closed'}"><span class="badge-dot ${pulse}"></span>${STATUS_LABEL[status]||status}</span>`;
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function buildSidebar() {
  const navEl  = document.getElementById('sidebar-nav');
  const userEl = document.getElementById('sidebar-user');

  const pendingCount = Storage.getBookings({ status: 'PENDING' }).length;
  navEl.innerHTML = Object.entries(VIEWS)
    .filter(([,v]) => v.roles.includes(currentUser.role))
    .map(([key, v]) => {
      const pill = (key === 'bookings' && pendingCount > 0)
        ? `<span style="margin-left:auto;min-width:1.125rem;height:1.125rem;border-radius:.5625rem;background:var(--amber-400);color:#fff;font:600 .6875rem var(--font-body);display:inline-flex;align-items:center;justify-content:center;padding:0 .3rem;line-height:1;flex-shrink:0">${pendingCount}</span>`
        : '';
      return `<button class="navbtn${currentView===key?' active':''}" data-view="${key}" onclick="navigate('${key}')">
        ${v.ic} <span>${v.label}</span>${pill}
      </button>`;
    }).join('');

  const initials = (currentUser.full_name||'?').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  userEl.innerHTML = `
    <div class="sidebar-user-avatar">${initials}</div>
    <div><div class="sidebar-user-name">${Storage.esc(currentUser.full_name)}</div>
    <div class="sidebar-user-role">${currentUser.role}</div></div>`;

  document.getElementById('topbar-role').textContent = currentUser.role;
  document.getElementById('topbar-user').textContent = currentUser.full_name;
}

function navigate(view) {
  if (!VIEWS[view] || !VIEWS[view].roles.includes(currentUser.role)) {
    adminToast('Anda tidak memiliki akses ke halaman ini.', 'error'); return;
  }
  currentView = view;
  document.getElementById('topbar-title').textContent = VIEWS[view].label;
  document.querySelectorAll('.navbtn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  const content = document.getElementById('admin-content');
  content.innerHTML = VIEWS[view].render();
  content.classList.remove('animate-fade-in');
  void content.offsetWidth;
  content.classList.add('animate-fade-in');
}

function adminLogout() { Storage.logout(); window.location.replace('login.html'); }

// ── Modal helpers ──────────────────────────────────────────────────────────
let _pendingConfirm = null;

function showConfirm(title, body, onConfirm, danger) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-body').innerHTML = body;
  _pendingConfirm = onConfirm;
  document.getElementById('confirm-footer').innerHTML =
    `<button class="cc-btn-ghost" onclick="closeConfirm()">Batal</button>
     <button class="${danger?'cc-btn-danger':'cc-btn-primary'}" onclick="closeConfirm();if(_pendingConfirm){_pendingConfirm();_pendingConfirm=null;}">Ya, Lanjutkan</button>`;
  document.getElementById('confirm-modal').classList.remove('hidden');
}
function closeConfirm() { document.getElementById('confirm-modal').classList.add('hidden'); }

function showFormModal(title, bodyHtml, footerHtml) {
  document.getElementById('form-modal-title').textContent = title;
  document.getElementById('form-modal-body').innerHTML = bodyHtml;
  document.getElementById('form-modal-footer').innerHTML = footerHtml;
  document.getElementById('form-modal').classList.remove('hidden');
}
function closeFormModal() { document.getElementById('form-modal').classList.add('hidden'); }

// ── VIEW: Dashboard ───────────────────────────────────────────────────────
function vDashboard() {
  const kpi = Storage.getKpis();
  const recent = Storage.getBookings().sort((a,b) => new Date(b.created_at)-new Date(a.created_at)).slice(0,8);

  const kpiCards = [
    { label:'Total Booking',    value: kpi.total,         sub: 'Hari ini: '+kpi.today,           cls:'' },
    { label:'Menunggu Konfirmasi', value: kpi.pending,    sub: 'Perlu tindakan',                  cls: kpi.pending>0?'cc-kpi-warning':'' },
    { label:'Sedang Berjalan',  value: kpi.en_route+kpi.on_site+kpi.assigned, sub: 'Assigned+EnRoute+OnSite', cls:'cc-kpi-accent' },
    { label:'Selesai',          value: kpi.completed+kpi.closed, sub: 'Completed & Closed',      cls:'' },
    { label:'Revenue',          value: ccFmt(kpi.revenue), sub: 'Dari booking selesai',          cls:'cc-kpi-accent', mono:true },
    { label:'Low Stock Alert',  value: kpi.lowStockCount, sub: 'Item inventory perlu restock',    cls: kpi.lowStockCount>0?'cc-kpi-danger':'' },
    { label:'Rating Rata-rata', value: kpi.avgRating > 0 ? '★ '+kpi.avgRating : '-', sub: kpi.feedbackCount+' ulasan', cls:'' },
    { label:'Dibatalkan',       value: kpi.cancelled,     sub: 'Total booking batal',             cls: kpi.cancelled>0?'cc-kpi-warning':'' },
  ];

  return `
  <div class="grid-4" style="gap:1rem;margin-bottom:1.5rem">
    ${kpiCards.map(k => `
    <div class="cc-kpi ${k.cls}">
      <div class="cc-kpi-label">${k.label}</div>
      <div class="cc-kpi-value ${k.mono?'text-mono':''}">${k.value}</div>
      <div class="cc-kpi-sub">${k.sub}</div>
    </div>`).join('')}
  </div>

  <div class="card-admin card-admin-lg">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
      <h3 class="cc-h3" style="margin:0">Booking Terbaru</h3>
      <button class="cc-btn-ghost" style="font-size:.8125rem" onclick="navigate('bookings')">Lihat Semua →</button>
    </div>
    <div class="cc-table-wrap">
      <table class="cc-table">
        <thead><tr><th>ID</th><th>Layanan</th><th>Customer</th><th>Jadwal</th><th>Status</th><th>Total</th><th>Aksi</th></tr></thead>
        <tbody>
          ${recent.map(b => `<tr>
            <td class="text-mono" style="font-size:.8rem">${b.id}</td>
            <td>${Storage.esc(b.services.map(s=>s.name).join(', '))}</td>
            <td>${Storage.esc(b.customer_name)}</td>
            <td style="white-space:nowrap">${b.preferred_date}<br><span class="cc-muted" style="font-size:.75rem">${b.preferred_time_slot} WIB</span></td>
            <td>${statusBadge(b.status)}</td>
            <td>${ccFmt(b.total)}</td>
            <td>
              ${b.status === 'PENDING' ? `<button class="cc-btn-primary" style="padding:.375rem .75rem;font-size:.8rem" onclick="confirmBooking('${b.id}')">Konfirmasi</button>` : ''}
              ${b.status === 'CONFIRMED' ? `<button class="cc-btn-ghost" style="padding:.375rem .75rem;font-size:.8rem" onclick="openAssignModal('${b.id}')">Assign</button>` : ''}
            </td>
          </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--command-muted)">Belum ada booking</td></tr>'}
        </tbody>
      </table>
    </div>
  </div>`;
}

// ── VIEW: Booking Management ──────────────────────────────────────────────
function vBookings() {
  const bookings = Storage.getBookings().sort((a,b) => new Date(b.created_at)-new Date(a.created_at));

  return `
  <div style="display:flex;gap:.5rem;margin-bottom:1.25rem;flex-wrap:wrap">
    <button class="cc-btn-primary" data-sf="all"       onclick="filterBookings('all',this)">Semua</button>
    <button class="cc-btn-ghost"   data-sf="PENDING"   onclick="filterBookings('PENDING',this)">Menunggu</button>
    <button class="cc-btn-ghost"   data-sf="CONFIRMED" onclick="filterBookings('CONFIRMED',this)">Dikonfirmasi</button>
    <button class="cc-btn-ghost"   data-sf="ASSIGNED"  onclick="filterBookings('ASSIGNED',this)">Ditugaskan</button>
    <button class="cc-btn-ghost"   data-sf="active"    onclick="filterBookings('active',this)">Berjalan</button>
    <button class="cc-btn-ghost"   data-sf="COMPLETED" onclick="filterBookings('COMPLETED',this)">Selesai</button>
    <button class="cc-btn-ghost"   data-sf="CANCELLED" onclick="filterBookings('CANCELLED',this)">Dibatalkan</button>
  </div>
  <div class="cc-table-wrap" id="bookings-table-wrap">
    ${renderBookingTable(bookings)}
  </div>`;
}

function renderBookingTable(list) {
  if (!list.length) return '<div style="text-align:center;padding:2rem;color:var(--command-muted)">Tidak ada booking.</div>';
  return `<table class="cc-table">
    <thead><tr><th>ID</th><th>Layanan</th><th>Customer</th><th>Jadwal</th><th>Area</th><th>Status</th><th>Total</th><th>Aksi</th></tr></thead>
    <tbody>
      ${list.map(b => {
        const area = Storage.getServiceArea(b.area_id);
        const report = Storage.getReportByBooking(b.id);
        const restrictedCancel = ['ASSIGNED','EN_ROUTE','ON_SITE'].includes(b.status) && !isManager();
        return `<tr>
          <td class="text-mono" style="font-size:.78rem">${b.id}</td>
          <td style="max-width:180px">${Storage.esc(b.services.map(s=>s.name).join(', '))}</td>
          <td>${Storage.esc(b.customer_name)}</td>
          <td style="white-space:nowrap">${b.preferred_date}<br><span class="cc-muted" style="font-size:.75rem">${b.preferred_time_slot} WIB</span></td>
          <td>${area ? Storage.esc(area.area_name) : '-'}</td>
          <td>${statusBadge(b.status)}</td>
          <td>${ccFmt(b.total)}</td>
          <td style="padding:0">
            <div style="display:flex;align-items:center;gap:.375rem;flex-wrap:wrap;height:100%;min-height:3.25rem;padding:.375rem .625rem">
              ${b.status==='PENDING' ? `<button class="cc-btn-primary" style="padding:.3rem .625rem;font-size:.78rem" onclick="confirmBooking('${b.id}')">Konfirmasi</button>` : ''}
              ${['CONFIRMED'].includes(b.status) ? `<button class="cc-btn-ghost" style="padding:.3rem .625rem;font-size:.78rem" onclick="openAssignModal('${b.id}')">Assign</button>` : ''}
              ${b.status==='COMPLETED' && !Storage.getFeedback({booking_id:b.id}).length ? `<button class="cc-btn-ghost" style="padding:.3rem .625rem;font-size:.78rem" onclick="makeFollowUp('${b.id}')">Follow-Up</button>` : ''}
              ${!['COMPLETED','CLOSED','CANCELLED'].includes(b.status) && !restrictedCancel
                ? `<button class="cc-btn-danger" style="padding:.3rem .625rem;font-size:.78rem" onclick="cancelBooking('${b.id}')">Batal</button>` : ''}
              ${restrictedCancel ? `<span class="cc-muted" style="font-size:.75rem">Perlu Manager</span>` : ''}
            </div>
          </td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;
}

function filterBookings(filter, btn) {
  document.querySelectorAll('[data-sf]').forEach(b => b.className = b.dataset.sf===filter ? 'cc-btn-primary' : 'cc-btn-ghost');
  let list = Storage.getBookings().sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
  const ACTIVE = ['EN_ROUTE','ON_SITE'];
  if (filter !== 'all' && filter !== 'active') list = list.filter(b => b.status === filter);
  else if (filter === 'active') list = list.filter(b => ACTIVE.includes(b.status));
  document.getElementById('bookings-table-wrap').innerHTML = renderBookingTable(list);
}

function confirmBooking(id) {
  showConfirm('Konfirmasi Booking', `<p class="cc-muted">Konfirmasi booking <strong class="text-mono">${id}</strong>?</p>`, () => {
    const r = Storage.confirmBooking(id, currentUser);
    if (r.ok) { adminToast('Booking dikonfirmasi.','success'); navigate('bookings'); }
    else adminToast(r.error,'error');
  });
}

function cancelBooking(id) {
  const b = Storage.getBooking(id);
  const restricted = ['ASSIGNED','EN_ROUTE','ON_SITE'].includes(b?.status);
  if (restricted && !isManager()) { adminToast('Hanya Manager yang dapat membatalkan booking ini.','error'); return; }
  showConfirm('Batalkan Booking', `<p class="cc-muted">Batalkan booking <strong class="text-mono">${id}</strong> (${STATUS_LABEL[b?.status]||b?.status})?</p>`, () => {
    const r = Storage.cancelBooking(id, currentUser, 'Dibatalkan via Command Center');
    if (r.ok) { adminToast('Booking dibatalkan.','success'); navigate('bookings'); }
    else adminToast(r.error,'error');
  }, true);
}

function makeFollowUp(parentId) {
  showConfirm('Buat Follow-Up Booking', `<p class="cc-muted">Buat booking follow-up dari <strong class="text-mono">${parentId}</strong>?</p>`, () => {
    const r = Storage.generateFollowUpBooking(parentId, currentUser);
    if (r.ok) { adminToast('Follow-up booking '+r.booking.id+' dibuat.','success'); navigate('bookings'); }
    else adminToast(r.error,'error');
  });
}

// ── VIEW: Schedule / Assignment (§10.4 double-booking prevention) ─────────
function vSchedule() {
  const pendingBookings = Storage.getBookings()
    .filter(b => b.status === 'CONFIRMED')
    .sort((a,b) => new Date(a.preferred_date+' '+a.preferred_time_slot) - new Date(b.preferred_date+' '+b.preferred_time_slot));

  const scheduledAssignments = Storage.getAssignments()
    .filter(a => ['SCHEDULED','EN_ROUTE','ON_SITE'].includes(a.status))
    .sort((a,b) => new Date(a.scheduled_date+' '+a.scheduled_time) - new Date(b.scheduled_date+' '+b.scheduled_time));

  return `
  <div class="grid-2" style="gap:1.25rem">

    <!-- Booking menunggu assignment -->
    <div class="card-admin card-admin-lg">
      <h3 class="cc-h3">Menunggu Penugasan <span class="badge badge-pending" style="font-size:.7rem;margin-left:.5rem">${pendingBookings.length}</span></h3>
      ${!pendingBookings.length ? '<p class="cc-muted">Semua booking sudah diassign.</p>' :
        pendingBookings.map(b => `
        <div style="border:1px solid var(--command-border);border-radius:.375rem;padding:.875rem;margin-bottom:.75rem">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:.5rem;flex-wrap:wrap;gap:.375rem">
            <div>
              <div style="font:600 .875rem var(--font-heading);color:var(--command-text)">${Storage.esc(b.services.map(s=>s.name).join(', '))}</div>
              <div class="text-mono" style="font-size:.75rem;color:var(--command-muted)">${b.id}</div>
            </div>
            ${statusBadge(b.status)}
          </div>
          <div style="font-size:.8125rem;color:var(--command-muted);margin-bottom:.75rem">
            ${IC_USER} ${Storage.esc(b.customer_name)} · ${IC_CAL} ${b.preferred_date} ${b.preferred_time_slot} WIB<br>
            ${IC_PIN} ${Storage.esc(b.service_address)}
          </div>
          <button class="cc-btn-primary" style="padding:.375rem .875rem;font-size:.8rem;width:100%" onclick="openAssignModal('${b.id}')">Assign Teknisi</button>
        </div>`).join('')}
    </div>

    <!-- Jadwal aktif -->
    <div class="card-admin card-admin-lg">
      <h3 class="cc-h3">Jadwal Aktif <span class="badge badge-assigned" style="font-size:.7rem;margin-left:.5rem">${scheduledAssignments.length}</span></h3>
      ${!scheduledAssignments.length ? '<p class="cc-muted">Tidak ada jadwal aktif.</p>' :
        scheduledAssignments.map(a => {
          const booking = Storage.getBooking(a.booking_id);
          const tech    = Storage.getTechnician(a.technician_id);
          return `
          <div style="border:1px solid var(--command-border);border-radius:.375rem;padding:.875rem;margin-bottom:.75rem">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:.375rem;flex-wrap:wrap;gap:.375rem">
              <div style="font:600 .875rem var(--font-heading);color:var(--command-text)">${booking?.services.map(s=>s.name).join(', ')||'-'}</div>
              <span class="badge ${a.status==='SCHEDULED'?'badge-assigned':a.status==='EN_ROUTE'?'badge-en-route':'badge-on-site'}" style="font-size:.7rem">${a.status}</span>
            </div>
            <div style="font-size:.8125rem;color:var(--command-muted)">
              ${IC_WRENCH} ${Storage.esc(tech?.full_name||'-')}<br>
              ${IC_CAL} ${a.scheduled_date} ${a.scheduled_time} WIB<br>
              ${IC_USER} ${Storage.esc(booking?.customer_name||'-')}
            </div>
          </div>`;
        }).join('')}
    </div>
  </div>`;
}

function openAssignModal(bookingId) {
  const booking = Storage.getBooking(bookingId);
  if (!booking) return;
  const techs = Storage.getTechnicians().filter(t => t.status !== 'OFF_DUTY');

  showFormModal('Assign Teknisi — ' + bookingId,
    `<div style="margin-bottom:1rem">
      <div class="cc-muted" style="font-size:.875rem;margin-bottom:.75rem">
        Booking: <strong>${booking.services.map(s=>s.name).join(', ')}</strong><br>
        Jadwal: <strong>${booking.preferred_date} ${booking.preferred_time_slot} WIB</strong><br>
        Alamat: ${Storage.esc(booking.service_address)}
      </div>
      <div id="assign-error" class="cc-alert cc-alert-error hidden" style="margin-bottom:.75rem"></div>
    </div>
    <div class="form-row">
      <label class="cc-label" for="assign-tech">Pilih Teknisi</label>
      <select class="cc-input" id="assign-tech">
        <option value="">-- Pilih Teknisi --</option>
        ${techs.map(t => {
          // Check if this technician is already busy at same date/time
          const clash = Storage.getAssignments().some(a =>
            a.technician_id === t.id &&
            a.scheduled_date === booking.preferred_date &&
            a.scheduled_time === booking.preferred_time_slot &&
            a.status !== 'CANCELLED'
          );
          return `<option value="${t.id}" ${clash ? 'disabled' : ''}>
            ${Storage.esc(t.full_name)} — ${t.status}${clash ? ' ⚠ Bentrok jadwal!' : ''}
          </option>`;
        }).join('')}
      </select>
    </div>
    <div class="form-row">
      <label class="cc-label" for="assign-notes">Catatan untuk Teknisi</label>
      <textarea class="cc-input" id="assign-notes" rows="2" placeholder="Instruksi khusus (opsional)"></textarea>
    </div>
    <!-- DOUBLE-BOOKING PREVENTION NOTE (§10.4): Storage.assignTechnician() juga menolak di level data -->
    <div class="cc-alert cc-alert-info" style="font-size:.8125rem">
      ⚠ Teknisi bertanda "Bentrok jadwal!" sudah memiliki jadwal pada waktu yang sama dan tidak dapat dipilih. Validasi juga ditegakkan di layer storage (defense-in-depth).
    </div>`,
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Batal</button>
     <button class="cc-btn-primary" onclick="doAssign('${bookingId}')">Assign Teknisi</button>`
  );
}

function doAssign(bookingId) {
  const techId = document.getElementById('assign-tech').value;
  const notes  = document.getElementById('assign-notes').value;
  const errEl  = document.getElementById('assign-error');
  if (!techId) { errEl.textContent='Pilih teknisi terlebih dahulu.'; errEl.classList.remove('hidden'); return; }

  const result = Storage.assignTechnician(bookingId, techId, currentUser, notes);
  if (result.ok) {
    closeFormModal();
    adminToast('Teknisi berhasil ditugaskan! Status booking → ASSIGNED.', 'success');
    navigate('schedule');
  } else {
    errEl.textContent = result.error;
    errEl.classList.remove('hidden');
  }
}

// ── VIEW: Reports ─────────────────────────────────────────────────────────
function vReports() {
  const reports = Storage.getReports()
    .map(r => {
      const assign  = Storage.getAssignment(r.assignment_id);
      const booking = assign ? Storage.getBooking(assign.booking_id) : null;
      const tech    = assign ? Storage.getTechnician(assign.technician_id) : null;
      return { ...r, booking, tech, assign };
    })
    .sort((a,b) => new Date(b.created_at)-new Date(a.created_at));

  return `
  <div class="cc-h2">Laporan Layanan Masuk</div>
  <div class="cc-table-wrap">
    <table class="cc-table">
      <thead><tr><th>ID Laporan</th><th>Booking</th><th>Teknisi</th><th>Customer</th><th>Waktu</th><th>Follow-Up</th><th>Aksi</th></tr></thead>
      <tbody>
        ${!reports.length ? '<tr><td colspan="7" style="text-align:center;color:var(--command-muted)">Belum ada laporan.</td></tr>' :
          reports.map(r => `<tr>
            <td class="text-mono" style="font-size:.78rem">${r.id}</td>
            <td class="text-mono" style="font-size:.78rem">${r.booking?.id||'-'}</td>
            <td>${Storage.esc(r.tech?.full_name||'-')}</td>
            <td>${Storage.esc(r.booking?.customer_name||'-')}</td>
            <td style="white-space:nowrap">${ccDateTime(r.created_at)}</td>
            <td>${r.follow_up_needed ? `<span class="badge badge-warning">${IC_ROTATE} ${r.recommended_follow_up_days||30} hari</span>` : '<span class="cc-muted">-</span>'}</td>
            <td>
              <button class="cc-btn-ghost" style="padding:.3rem .625rem;font-size:.78rem" onclick="openReport('${r.id}')">Detail</button>
              ${r.follow_up_needed && r.booking?.status==='COMPLETED' ? `<button class="cc-btn-primary" style="padding:.3rem .625rem;font-size:.78rem;margin-left:.375rem" onclick="makeFollowUp('${r.booking.id}')">Follow-Up</button>` : ''}
            </td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function openReport(reportId) {
  const r      = Storage.getReport(reportId);
  if (!r) return;
  const assign  = Storage.getAssignment(r.assignment_id);
  const booking = assign ? Storage.getBooking(assign.booking_id) : null;
  const tech    = assign ? Storage.getTechnician(assign.technician_id) : null;

  showFormModal('Detail Laporan — ' + reportId,
    `<div style="display:grid;gap:.75rem;font-size:.875rem">
      <div><span class="cc-muted">Booking:</span> <span class="text-mono">${booking?.id||'-'}</span></div>
      <div><span class="cc-muted">Teknisi:</span> ${Storage.esc(tech?.full_name||'-')}</div>
      <div><span class="cc-muted">Customer:</span> ${Storage.esc(booking?.customer_name||'-')}</div>
      <hr style="border-color:var(--command-border)">
      <div><span class="cc-muted">Hama ditemukan:</span> <strong>${r.pest_types_found.join(', ')||'-'}</strong></div>
      <div><span class="cc-muted">Infestasi aktual:</span> <strong>${r.actual_infestation_level}</strong></div>
      <div><span class="cc-muted">Area dirawat:</span> ${r.areas_treated.join(', ')||'-'}</div>
      <div><span class="cc-muted">Metode:</span> ${r.treatment_methods.join(', ')||'-'}</div>
      ${r.chemicals?.length ? `<div><span class="cc-muted">Bahan kimia:</span><br>${r.chemicals.map(c=>{const i=Storage.getInventoryItem(c.item_id);return (i?Storage.esc(i.name):c.item_id)+': '+c.qty_used+(i?' '+i.unit:'');}).join('<br>')}</div>` : ''}
      ${r.technician_recommendations ? `<div><span class="cc-muted">Rekomendasi:</span><br>${Storage.esc(r.technician_recommendations)}</div>` : ''}
      ${r.follow_up_needed ? `<div class="badge badge-warning" style="display:inline-flex">${IC_ROTATE} Follow-up dalam ${r.recommended_follow_up_days||30} hari</div>` : ''}
    </div>`,
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Tutup</button>`
  );
}

// ── VIEW: Inventory ────────────────────────────────────────────────────────
function vInventory() {
  const inv = Storage.getInventory();

  // MANAGER can adjust/restock; COORDINATOR is read-only (§9.1)
  const canEdit = isManager();
  const readonlyNote = !canEdit ? `<div class="cc-alert cc-alert-info" style="margin-bottom:1rem;font-size:.8125rem">Mode tampilan — Anda login sebagai Coordinator. Hanya Manager yang dapat mengubah stok.</div>` : '';

  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:.75rem">
    <div>
      <div class="cc-h2" style="margin-bottom:0">Inventory Bahan Kimia</div>
      <div class="cc-muted" style="font-size:.875rem">${inv.filter(i=>i.qty_on_hand<=i.reorder_level).length} item perlu restock</div>
    </div>
    ${canEdit ? '<button class="cc-btn-primary" onclick="openRestockModal()">+ Restock Item</button>' : ''}
  </div>
  ${readonlyNote}
  <div class="cc-table-wrap">
    <table class="cc-table">
      <thead><tr><th>ID</th><th>Nama Bahan</th><th>Unit</th><th>Stok Saat Ini</th><th>Reorder Level</th><th>Status</th>${canEdit?'<th>Aksi</th>':''}</tr></thead>
      <tbody>
        ${inv.map(item => {
          const lowStock = item.qty_on_hand <= item.reorder_level;
          return `<tr>
            <td class="text-mono" style="font-size:.8rem">${item.id}</td>
            <td>${Storage.esc(item.name)}</td>
            <td>${item.unit}</td>
            <td style="font:600 1rem var(--font-heading);color:${lowStock?'var(--amber-400)':'var(--command-text)'}">${item.qty_on_hand}</td>
            <td class="cc-muted">${item.reorder_level}</td>
            <td>${lowStock
              ? '<span class="badge badge-pending">⚠ Low Stock</span>'
              : '<span class="badge badge-completed">✓ OK</span>'}</td>
            ${canEdit ? `<td>
              <button class="cc-btn-primary" style="padding:.3rem .625rem;font-size:.78rem" onclick="openRestockModal('${item.id}')">Restock</button>
              <button class="cc-btn-ghost"   style="padding:.3rem .625rem;font-size:.78rem;margin-left:.375rem" onclick="openAdjustModal('${item.id}')">Adjust</button>
            </td>` : ''}
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>`;
}

function openRestockModal(itemId) {
  // Manager only — enforced here AND in Storage.adjustInventory()
  if (!isManager()) { adminToast('Hanya Manager yang dapat melakukan restock.','error'); return; }
  const inv = Storage.getInventory();
  showFormModal('Restock Inventory',
    `<div class="form-row">
      <label class="cc-label" for="restock-item">Item</label>
      <select class="cc-input" id="restock-item">
        ${inv.map(i => `<option value="${i.id}" ${i.id===itemId?'selected':''}>${Storage.esc(i.name)} (${i.qty_on_hand} ${i.unit})</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <label class="cc-label" for="restock-qty">Jumlah Restock</label>
      <input class="cc-input" type="number" id="restock-qty" min="0.01" step="0.01" placeholder="cth: 10">
    </div>
    <div id="restock-error" class="cc-alert cc-alert-error hidden"></div>`,
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Batal</button>
     <button class="cc-btn-primary" onclick="doRestock()">Restock</button>`
  );
}

function doRestock() {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const itemId = document.getElementById('restock-item').value;
  const qty    = parseFloat(document.getElementById('restock-qty').value);
  const errEl  = document.getElementById('restock-error');
  const v = Validate.inventoryRestock({ item_id: itemId, qty });
  if (!v.valid) { errEl.textContent = Object.values(v.errors).join(' '); errEl.classList.remove('hidden'); return; }
  Storage.adjustInventory(itemId, qty, 'restock manual', null, currentUser);
  closeFormModal();
  adminToast('Restock berhasil!', 'success');
  navigate('inventory');
}

function openAdjustModal(itemId) {
  // Manager only
  if (!isManager()) { adminToast('Hanya Manager yang dapat melakukan adjustment.','error'); return; }
  const item = Storage.getInventoryItem(itemId);
  showFormModal('Adjust Stok — ' + (item?.name||itemId),
    `<div class="cc-muted" style="font-size:.875rem;margin-bottom:1rem">Stok saat ini: <strong>${item?.qty_on_hand} ${item?.unit}</strong></div>
    <div class="form-row">
      <label class="cc-label" for="adj-delta">Perubahan Qty (positif = tambah, negatif = kurangi)</label>
      <input class="cc-input" type="number" id="adj-delta" step="0.01" placeholder="cth: -2.5 atau 10">
    </div>
    <div class="form-row">
      <label class="cc-label" for="adj-reason">Alasan Adjustment</label>
      <input class="cc-input" type="text" id="adj-reason" placeholder="cth: Koreksi stock opname">
    </div>
    <div id="adj-error" class="cc-alert cc-alert-error hidden"></div>`,
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Batal</button>
     <button class="cc-btn-primary" onclick="doAdjust('${itemId}')">Simpan</button>`
  );
}

function doAdjust(itemId) {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const delta  = parseFloat(document.getElementById('adj-delta').value);
  const reason = document.getElementById('adj-reason').value;
  const errEl  = document.getElementById('adj-error');
  if (isNaN(delta) || delta === 0) { errEl.textContent='Masukkan perubahan qty yang valid.'; errEl.classList.remove('hidden'); return; }
  Storage.adjustInventory(itemId, delta, reason||'manual adjustment', null, currentUser);
  closeFormModal();
  adminToast('Stok berhasil diperbarui.', 'success');
  navigate('inventory');
}

// ── VIEW: Technician Management (MANAGER ONLY §9.1) ───────────────────────
function vTechnicians() {
  // Double gating: sidebar already hides this for COORDINATOR, but render also checks (defense-in-depth)
  if (!isManager()) {
    return `<div class="cc-alert cc-alert-error">Akses ditolak. Manajemen Teknisi hanya tersedia untuk Manager.</div>`;
  }

  const techs = Storage.getTechnicians();
  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:.75rem">
    <div class="cc-h2" style="margin-bottom:0">Manajemen Teknisi</div>
    <button class="cc-btn-primary" onclick="openAddTechModal()">+ Tambah Teknisi</button>
  </div>
  <div class="cc-table-wrap">
    <table class="cc-table">
      <thead><tr><th>ID</th><th>Foto</th><th>Nama</th><th>Telepon</th><th>Spesialisasi</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>
        ${techs.map(t => {
          const statusCls = t.status==='AVAILABLE'?'badge-available':t.status==='BUSY'?'badge-busy':'badge-off-duty';
          const statusLbl = t.status==='AVAILABLE'?'Tersedia':t.status==='BUSY'?'Bertugas':'Tidak Aktif';
          return `<tr>
            <td class="text-mono" style="font-size:.8rem">${t.id}</td>
            <td><img src="${t.photo_url}" alt="${Storage.esc(t.full_name)}" style="width:2.25rem;height:2.25rem;border-radius:50%;object-fit:cover"></td>
            <td><div style="font:600 .875rem var(--font-body);color:var(--command-text)">${Storage.esc(t.full_name)}</div><div class="cc-muted" style="font-size:.75rem">${t.email||''}</div></td>
            <td>${Storage.esc(t.phone)}</td>
            <td style="max-width:200px;font-size:.8rem">${(t.specializations||[]).map(s=>{const st=Storage.getServiceType(s);return st?st.name:s;}).join(', ')}</td>
            <td><span class="badge ${statusCls}">${statusLbl}</span></td>
            <td style="white-space:nowrap">
              <button class="cc-btn-ghost" style="padding:.3rem .625rem;font-size:.78rem" onclick="openEditTechModal('${t.id}')">Edit</button>
              <button class="${t.status==='OFF_DUTY'?'cc-btn-primary':'cc-btn-danger'}" style="padding:.3rem .625rem;font-size:.78rem;margin-left:.375rem" onclick="toggleTechStatus('${t.id}')">
                ${t.status==='OFF_DUTY'?'Aktifkan':'Nonaktifkan'}
              </button>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>`;
}

function openAddTechModal() {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  showFormModal('Tambah Teknisi Baru',
    techForm({}),
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Batal</button>
     <button class="cc-btn-primary" onclick="saveTech()">Simpan</button>`
  );
}

function openEditTechModal(techId) {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const t = Storage.getTechnician(techId);
  if (!t) return;
  showFormModal('Edit Teknisi — ' + techId, techForm(t),
    `<button class="cc-btn-ghost" onclick="closeFormModal()">Batal</button>
     <button class="cc-btn-primary" onclick="saveTech('${techId}')">Simpan</button>`
  );
}

function techForm(t) {
  const services = Storage.getServiceTypes();
  const areas    = Storage.getServiceAreas();
  return `
    <div class="form-row">
      <label class="cc-label" for="tf-name">Nama Lengkap</label>
      <input class="cc-input" type="text" id="tf-name" value="${Storage.esc(t.full_name||'')}">
    </div>
    <div class="form-row">
      <label class="cc-label" for="tf-email">Email</label>
      <input class="cc-input" type="email" id="tf-email" value="${Storage.esc(t.email||'')}">
    </div>
    <div class="form-row">
      <label class="cc-label" for="tf-phone">Telepon</label>
      <input class="cc-input" type="tel" id="tf-phone" value="${Storage.esc(t.phone||'')}">
    </div>
    <div class="form-row">
      <label class="cc-label" for="tf-password">Password</label>
      <input class="cc-input" type="text" id="tf-password" value="${Storage.esc(t.password||'')}">
    </div>
    <div class="form-row">
      <label class="cc-label">Spesialisasi</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.375rem">
        ${services.map(s => `<label style="display:flex;align-items:center;gap:.375rem;font-size:.8125rem">
          <input type="checkbox" value="${s.id}" ${(t.specializations||[]).includes(s.id)?'checked':''} style="accent-color:var(--command-accent)">
          ${Storage.esc(s.name)}</label>`).join('')}
      </div>
    </div>
    <div class="form-row">
      <label class="cc-label">Area Layanan</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.375rem">
        ${areas.map(a => `<label style="display:flex;align-items:center;gap:.375rem;font-size:.8125rem">
          <input type="checkbox" value="${a.id}" ${(t.areas||[]).includes(a.id)?'checked':''} style="accent-color:var(--command-accent)">
          ${Storage.esc(a.area_name)}</label>`).join('')}
      </div>
    </div>
    <div id="tf-error" class="cc-alert cc-alert-error hidden" style="margin-top:.75rem"></div>`;
}

function saveTech(existingId) {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const name     = document.getElementById('tf-name').value.trim();
  const email    = document.getElementById('tf-email').value.trim();
  const phone    = document.getElementById('tf-phone').value.trim();
  const password = document.getElementById('tf-password').value.trim();
  const specs    = Array.from(document.querySelectorAll('#form-modal-body input[type=checkbox]:checked')).filter(c=>c.value.startsWith('ST')).map(c=>c.value);
  const areas    = Array.from(document.querySelectorAll('#form-modal-body input[type=checkbox]:checked')).filter(c=>c.value.startsWith('SA')).map(c=>c.value);
  const errEl    = document.getElementById('tf-error');
  if (!name || !phone) { errEl.textContent='Nama dan telepon wajib diisi.'; errEl.classList.remove('hidden'); return; }

  const payload = { full_name: name, email, phone, password, specializations: specs, areas, status: 'AVAILABLE',
    ...(existingId ? { id: existingId } : { photo_url: `https://i.pravatar.cc/150?u=${Date.now()}`, joined_at: new Date().toISOString() }) };
  const r = Storage.upsertTechnician(payload, currentUser);
  if (r.ok) { closeFormModal(); adminToast('Data teknisi berhasil disimpan.','success'); navigate('technicians'); }
  else { errEl.textContent = r.error; errEl.classList.remove('hidden'); }
}

function toggleTechStatus(techId) {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const t = Storage.getTechnician(techId);
  if (!t) return;
  const newStatus = t.status === 'OFF_DUTY' ? 'AVAILABLE' : 'OFF_DUTY';
  const r = Storage.upsertTechnician({ ...t, status: newStatus }, currentUser);
  if (r.ok) { adminToast('Status teknisi diperbarui.','success'); navigate('technicians'); }
  else adminToast(r.error,'error');
}

// ── VIEW: Analytics (Session 7 scope — placeholder stub) ─────────────────
function vAnalytics() {
  const kpi  = Storage.getKpis();
  const mix  = Storage.statusMix();
  const tops = Storage.topServices(5);
  const over = Storage.bookingsOverTime(7);

  // Manager gets full view, Coordinator gets summary only (§9.1)
  const summaryOnly = !isManager();

  return `
  <div class="cc-h2">Analytics & KPI</div>
  ${summaryOnly ? '<div class="cc-alert cc-alert-info" style="margin-bottom:1rem;font-size:.8125rem">Mode ringkas — export CSV dan chart detail tersedia untuk Manager.</div>' : ''}

  <!-- KPI summary -->
  <div class="grid-4" style="gap:1rem;margin-bottom:1.5rem">
    <div class="cc-kpi cc-kpi-accent"><div class="cc-kpi-label">Total Booking</div><div class="cc-kpi-value">${kpi.total}</div></div>
    <div class="cc-kpi"><div class="cc-kpi-label">Revenue</div><div class="cc-kpi-value text-mono" style="font-size:1.25rem">${ccFmt(kpi.revenue)}</div></div>
    <div class="cc-kpi"><div class="cc-kpi-label">Rating Rata-rata</div><div class="cc-kpi-value">${kpi.avgRating > 0 ? '★ '+kpi.avgRating : '-'}</div></div>
    <div class="cc-kpi"><div class="cc-kpi-label">Ulasan</div><div class="cc-kpi-value">${kpi.feedbackCount}</div></div>
  </div>

  <div class="grid-2" style="gap:1.25rem;margin-bottom:1.25rem">
    <!-- Status mix -->
    <div class="card-admin card-admin-lg">
      <h3 class="cc-h3">Distribusi Status</h3>
      ${Object.entries(mix).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).map(([s,n]) => `
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.625rem">
          <span style="min-width:130px;font-size:.8125rem;color:var(--command-muted)">${STATUS_LABEL[s]||s}</span>
          <div style="flex:1;height:.5rem;background:var(--command-canvas);border-radius:999px;overflow:hidden">
            <div style="height:100%;width:${kpi.total?Math.round(n/kpi.total*100):0}%;background:var(--command-accent);border-radius:999px"></div>
          </div>
          <span style="font:600 .875rem var(--font-heading);color:var(--command-text);min-width:2rem;text-align:right">${n}</span>
        </div>`).join('')}
    </div>

    <!-- Top services -->
    <div class="card-admin card-admin-lg">
      <h3 class="cc-h3">Layanan Terpopuler</h3>
      ${tops.map((s,i) => `
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.625rem">
          <span style="font:700 1rem var(--font-heading);color:var(--command-accent);min-width:1.5rem">${i+1}</span>
          <span style="flex:1;font-size:.875rem;color:var(--command-text)">${Storage.esc(s.name)}</span>
          <span style="font:600 .875rem var(--font-heading);color:var(--command-text)">${s.count}×</span>
        </div>`).join('') || '<p class="cc-muted">Belum ada data.</p>'}
    </div>
  </div>

  <!-- Bookings over time (7 hari) -->
  <div class="card-admin card-admin-lg">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:.5rem">
      <h3 class="cc-h3" style="margin:0">Booking 7 Hari Terakhir</h3>
      ${isManager() ? '<button class="cc-btn-ghost" style="font-size:.8rem;padding:.375rem .75rem" onclick="exportCsv()">⬇ Export CSV</button>' : ''}
    </div>
    <div style="display:flex;align-items:flex-end;gap:.5rem;height:120px">
      ${(() => {
        const max = Math.max(...over.map(d=>d.count), 1);
        return over.map(d => `
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:.375rem">
            <span style="font:600 .75rem var(--font-heading);color:var(--command-text)">${d.count||''}</span>
            <div style="width:100%;background:var(--command-accent);border-radius:.25rem .25rem 0 0;height:${Math.round(d.count/max*80)+8}px;min-height:4px;opacity:${d.count?1:.2}"></div>
            <span class="cc-muted" style="font-size:.65rem;white-space:nowrap">${d.date.slice(5)}</span>
          </div>`).join('');
      })()}
    </div>
  </div>`;
}

function exportCsv() {
  if (!isManager()) { adminToast('Hanya Manager.','error'); return; }
  const rows = Storage.getBookings().map(b => ({
    id: b.id, customer: b.customer_name, status: b.status,
    services: b.services.map(s=>s.name).join('; '),
    total: b.total, tanggal: b.preferred_date, dibuat: b.created_at,
  }));
  if (!rows.length) { adminToast('Tidak ada data.'); return; }
  const header = Object.keys(rows[0]).join(',');
  const body   = rows.map(r => Object.values(r).map(v => `"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob   = new Blob([header+'\n'+body], { type:'text/csv' });
  const url    = URL.createObjectURL(blob);
  const a      = document.createElement('a'); a.href=url; a.download='bugbuster-bookings.csv'; a.click();
  URL.revokeObjectURL(url);
  adminToast('CSV berhasil diexport!','success');
}

// ── VIEW: Audit Log ────────────────────────────────────────────────────────
function vAuditLog() {
  const roles = ['CUSTOMER','TECHNICIAN','COORDINATOR','MANAGER','SYSTEM'];
  const today = new Date().toISOString().slice(0,10);
  const weekAgo = new Date(Date.now() - 7*24*60*60*1000).toISOString().slice(0,10);

  return `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:.75rem">
    <div class="cc-h2" style="margin-bottom:0">Audit Log ${!isManager()?'(Scope Anda)':''}</div>
  </div>

  <!-- Filter bar (§9.2) -->
  <div class="card-admin" style="margin-bottom:1.25rem;padding:.875rem">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.75rem;align-items:flex-end">
      ${isManager() ? `
      <div>
        <label class="cc-label" for="alf-role">Filter Role Aktor</label>
        <select class="cc-input" id="alf-role">
          <option value="">Semua Role</option>
          ${roles.map(r=>`<option value="${r}">${r}</option>`).join('')}
        </select>
      </div>` : ''}
      <div>
        <label class="cc-label" for="alf-from">Dari Tanggal</label>
        <input class="cc-input" type="date" id="alf-from" value="${weekAgo}" max="${today}">
      </div>
      <div>
        <label class="cc-label" for="alf-to">Hingga Tanggal</label>
        <input class="cc-input" type="date" id="alf-to" value="${today}" max="${today}">
      </div>
      <div>
        <label class="cc-label" for="alf-action">Cari Aksi</label>
        <input class="cc-input" type="text" id="alf-action" placeholder="cth: ASSIGN_TECHNICIAN">
      </div>
      <div style="padding-top:1.375rem">
        <button class="cc-btn-primary" style="width:100%" onclick="applyAuditFilter()">Terapkan Filter</button>
      </div>
      <div style="padding-top:1.375rem">
        <button class="cc-btn-ghost" style="width:100%" onclick="resetAuditFilter()">Reset</button>
      </div>
    </div>
  </div>

  <div id="audit-table-wrap">
    ${renderAuditTable()}
  </div>`;
}

function renderAuditTable(filter) {
  let ledger = Storage.getLedger();
  if (!isManager()) ledger = ledger.filter(e => e.actor_id === currentUser.id);

  if (filter) {
    if (filter.role)       ledger = ledger.filter(e => e.actor_role === filter.role);
    if (filter.date_from)  ledger = ledger.filter(e => e.timestamp >= filter.date_from);
    if (filter.date_to)    ledger = ledger.filter(e => e.timestamp <= filter.date_to + 'T23:59:59Z');
    if (filter.action)     ledger = ledger.filter(e => e.action.toLowerCase().includes(filter.action.toLowerCase()));
  }

  const shown = ledger.slice(0, 200);
  return `
  <div style="display:flex;justify-content:flex-end;margin-bottom:.5rem">
    <span class="cc-muted" style="font-size:.8125rem">${shown.length} dari ${ledger.length} entri ditampilkan</span>
  </div>
  <div class="cc-table-wrap">
    <table class="cc-table">
      <thead><tr><th>Waktu</th><th>Aktor</th><th>Role</th><th>Aksi</th><th>Entity</th><th>Deskripsi</th></tr></thead>
      <tbody>
        ${!shown.length ? '<tr><td colspan="6" style="text-align:center;color:var(--command-muted);padding:2rem">Tidak ada log yang cocok dengan filter.</td></tr>' :
          shown.map(e => `<tr>
            <td class="text-mono" style="font-size:.72rem;white-space:nowrap">${ccDateTime(e.timestamp)}</td>
            <td style="font-size:.8rem">${Storage.esc(e.actor_name||e.actor_id)}</td>
            <td><span class="cc-muted" style="font-size:.75rem">${e.actor_role}</span></td>
            <td style="font-size:.8rem;color:var(--command-accent);font-family:var(--font-mono)">${e.action}</td>
            <td class="text-mono" style="font-size:.72rem">${e.entity_type}/${e.entity_id||'-'}</td>
            <td style="font-size:.8rem;max-width:260px;white-space:normal">${Storage.esc(e.description||'')}</td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function applyAuditFilter() {
  const role   = isManager() ? (document.getElementById('alf-role')?.value||'') : '';
  const from   = document.getElementById('alf-from')?.value||'';
  const to     = document.getElementById('alf-to')?.value||'';
  const action = document.getElementById('alf-action')?.value||'';
  document.getElementById('audit-table-wrap').innerHTML =
    renderAuditTable({ role, date_from: from, date_to: to, action });
}

function resetAuditFilter() {
  const today   = new Date().toISOString().slice(0,10);
  const weekAgo = new Date(Date.now()-7*24*60*60*1000).toISOString().slice(0,10);
  if (isManager() && document.getElementById('alf-role'))   document.getElementById('alf-role').value = '';
  if (document.getElementById('alf-from'))  document.getElementById('alf-from').value  = weekAgo;
  if (document.getElementById('alf-to'))    document.getElementById('alf-to').value    = today;
  if (document.getElementById('alf-action')) document.getElementById('alf-action').value = '';
  document.getElementById('audit-table-wrap').innerHTML = renderAuditTable();
}

// ── Init ───────────────────────────────────────────────────────────────────
buildSidebar();
navigate('dashboard');

// Re-render saat ada perubahan dari Firebase Sync (cross-device — §10.3, T6)
window.addEventListener('bb:sync', () => {
  if (currentView) navigate(currentView);
});
