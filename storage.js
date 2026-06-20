/* js/storage.js — stable method surface; semua business logic + state di sini.
 * UI (main.js / technician.js / admin.js) TIDAK boleh menyentuh localStorage langsung.
 * Dibaca setelah data.js (BB_DATA harus tersedia).
 *
 * Folklore:
 * - Array coercion: Firebase RTDB menyimpan array kosong/sparse sebagai object;
 *   _get() selalu mengembalikan array asli.
 * - Luhn: check digit pada Booking ID — lihat §6 CLAUDE.md.
 * - Demo-grade auth: password disimpan plaintext di localStorage — caveat diketahui,
 *   perlu Firebase Auth sebelum data customer asli masuk.
 */

const Storage = (() => {
  'use strict';

  // ── Private helpers ───────────────────────────────────────────────────────
  function _get(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      // Array coercion: Firebase RTDB kadang serialize array jadi object
      if (parsed && !Array.isArray(parsed) && typeof parsed === 'object' && !Object.keys(parsed).some(k => isNaN(Number(k)))) {
        const keys = Object.keys(parsed).filter(k => !isNaN(Number(k))).sort((a,b) => a-b);
        if (keys.length > 0) return keys.map(k => parsed[k]).filter(v => v != null);
      }
      return parsed ?? fallback;
    } catch { return fallback; }
  }

  function _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    if (window.Sync && window.Sync.enabled) window.Sync.push(key, value);
  }

  function _seq(name) {
    const seqs = _get('bb_seq', {});
    seqs[name] = (seqs[name] || 0) + 1;
    _set('bb_seq', seqs);
    return seqs[name];
  }

  // ── HTML escaping helper (dipakai halaman untuk mencegah XSS) ────────────
  function esc(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#39;');
  }

  // ── Luhn algorithm (§6) ───────────────────────────────────────────────────
  function luhnDigit(numStr) {
    let sum = 0, dbl = true;
    for (let i = numStr.length - 1; i >= 0; i--) {
      let d = +numStr[i];
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return (10 - (sum % 10)) % 10;
  }

  function luhnValid(fullDigits) {
    if (!fullDigits || fullDigits.length === 0) return false;
    let sum = 0, dbl = false;
    for (let i = fullDigits.length - 1; i >= 0; i--) {
      let d = +fullDigits[i];
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  function validBookingId(id) {
    if (!id) return false;
    const clean = String(id).trim().toUpperCase();
    // Format: BK-YYYY-NNNN-C
    if (!/^BK-\d{4}-\d{4}-\d$/.test(clean)) return false;
    const digits = clean.replace(/\D/g, '');
    return luhnValid(digits);
  }

  // ── ID generators ─────────────────────────────────────────────────────────
  function genBookingId() {
    const seq  = _seq('booking');
    const year = new Date().getFullYear();
    const core = String(year) + String(seq).padStart(4, '0');
    const chk  = luhnDigit(core);
    return `BK-${year}-${String(seq).padStart(4, '0')}-${chk}`;
  }

  function genCustomerId() {
    const seq  = _seq('customer');
    const year = new Date().getFullYear();
    return `CU-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genAssignmentId() {
    const seq  = _seq('assignment');
    const year = new Date().getFullYear();
    return `AS-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genReportId() {
    const seq  = _seq('report');
    const year = new Date().getFullYear();
    return `SR-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genInvoiceId() {
    const seq  = _seq('invoice');
    const year = new Date().getFullYear();
    return `INV-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genFeedbackId() {
    const seq  = _seq('feedback');
    const year = new Date().getFullYear();
    return `FB-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genAuditId() {
    const seq  = _seq('audit');
    const year = new Date().getFullYear();
    return `AUD-${year}-${String(seq).padStart(4, '0')}`;
  }

  function genNotifId() {
    const seq  = _seq('notif');
    return `NTF-${Date.now()}-${seq}`;
  }

  // ── Audit log (§9.2) ──────────────────────────────────────────────────────
  function log(actor_id, actor_name, actor_role, entity_type, entity_id, action, description) {
    const ledger = _get('bb_ledger', []);
    const entry = {
      id: genAuditId(),
      timestamp: new Date().toISOString(),
      actor_id:   actor_id   || 'SYSTEM',
      actor_name: actor_name || 'Sistem',
      actor_role: actor_role || 'SYSTEM',
      action,
      entity_type,
      entity_id,
      description,
    };
    ledger.unshift(entry);
    // Terbaru di depan; cap 500 entri
    if (ledger.length > 500) ledger.length = 500;
    _set('bb_ledger', ledger);
    return entry;
  }

  // ── Notifications ─────────────────────────────────────────────────────────
  function notify(recipient_id, recipient_type, booking_id, notification_type, title, message) {
    const notifs = _get('bb_notifications', []);
    const n = {
      id: genNotifId(),
      recipient_id,
      recipient_type,
      booking_id,
      notification_type,
      title,
      message,
      is_read: false,
      sent_at: new Date().toISOString(),
      read_at: null,
    };
    notifs.unshift(n);
    _set('bb_notifications', notifs);
    return n;
  }

  function getNotifications(recipient_id, recipient_type) {
    return _get('bb_notifications', []).filter(
      n => n.recipient_id === recipient_id && n.recipient_type === recipient_type
    );
  }

  function markNotifRead(notif_id) {
    const notifs = _get('bb_notifications', []);
    const n = notifs.find(x => x.id === notif_id);
    if (n) { n.is_read = true; n.read_at = new Date().toISOString(); _set('bb_notifications', notifs); }
  }

  // ── Auth / Session (§9.1) ─────────────────────────────────────────────────
  function login(email, password) {
    const em = (email || '').trim().toLowerCase();
    const pw = (password || '');

    const c = getCustomers().find(u => u.email.toLowerCase() === em && u.password === pw);
    if (c) { const user = { ...c, role: 'CUSTOMER' }; _set('bb_session', user); return { ok: true, user }; }

    const t = getTechnicians().find(u => u.email.toLowerCase() === em && u.password === pw);
    if (t) { const user = { ...t, role: 'TECHNICIAN' }; _set('bb_session', user); return { ok: true, user }; }

    const a = getAdmins().find(u => u.email.toLowerCase() === em && u.password === pw);
    if (a) { const user = { ...a, role: a.role.toUpperCase() }; _set('bb_session', user); return { ok: true, user }; }

    return { ok: false, error: 'Email atau password yang Anda masukkan salah.' };
  }

  function logout() { localStorage.removeItem('bb_session'); }

  function getSession() { return _get('bb_session', null); }

  // ── Catalog (read-only) ───────────────────────────────────────────────────
  function getServiceTypes()       { return _get('bb_service_types', []); }
  function getServiceType(id)      { return getServiceTypes().find(s => s.id === id) || null; }
  function getServiceAreas()       { return _get('bb_service_areas', []); }
  function getServiceArea(id)      { return getServiceAreas().find(a => a.id === id) || null; }
  function getBOM(serviceTypeId)   { const bom = _get('bb_bom', {}); return bom[serviceTypeId] || []; }

  // ── Inventory ─────────────────────────────────────────────────────────────
  function getInventory()          { return _get('bb_inventory', []); }
  function getInventoryItem(id)    { return getInventory().find(i => i.id === id) || null; }

  function adjustInventory(itemId, delta, reason, ref, actor) {
    const inv  = getInventory();
    const item = inv.find(i => i.id === itemId);
    if (!item) return null;
    const before = item.qty_on_hand;
    item.qty_on_hand = Math.max(0, Math.round((item.qty_on_hand + delta) * 100) / 100);
    _set('bb_inventory', inv);
    const actorId   = actor ? actor.id : null;
    const actorName = actor ? actor.full_name : null;
    const actorRole = actor ? actor.role : 'SYSTEM';
    log(
      actorId, actorName, actorRole,
      'inventory', itemId,
      'ADJUST_INVENTORY',
      (delta < 0 ? 'Pemakaian ' : 'Restock ') +
        Math.abs(delta) + ' ' + item.unit + ' ' + item.name +
        ' (sebelum: ' + before + ', sesudah: ' + item.qty_on_hand + ')' +
        (reason ? ' — ' + reason : '') + (ref ? ' [ref: ' + ref + ']' : '')
    );
    return item;
  }

  // ── Customers ─────────────────────────────────────────────────────────────
  function getCustomers()          { return _get('bb_customers', []); }
  function getCustomer(id)         { return getCustomers().find(c => c.id === id) || null; }

  function upsertCustomer(payload) {
    const customers = getCustomers();
    const existing  = customers.find(c => c.email.toLowerCase() === payload.email.toLowerCase());
    if (existing) {
      Object.assign(existing, payload);
      _set('bb_customers', customers);
      return existing;
    }
    const c = { ...payload, id: genCustomerId(), created_at: new Date().toISOString() };
    customers.push(c);
    _set('bb_customers', customers);
    return c;
  }

  // ── Admins ────────────────────────────────────────────────────────────────
  function getAdmins()             { return _get('bb_admins', []); }
  function getAdmin(id)            { return getAdmins().find(a => a.id === id) || null; }

  // ── Technicians ───────────────────────────────────────────────────────────
  function getTechnicians()        { return _get('bb_technicians', []); }
  function getTechnician(id)       { return getTechnicians().find(t => t.id === id) || null; }

  function upsertTechnician(payload, byAdmin) {
    if (!byAdmin || byAdmin.role !== 'MANAGER') return { ok: false, error: 'Hanya Manager yang dapat mengelola data teknisi.' };
    const techs = getTechnicians();
    const existing = techs.find(t => t.id === payload.id);
    if (existing) {
      Object.assign(existing, payload);
      _set('bb_technicians', techs);
      log(byAdmin.id, byAdmin.full_name, byAdmin.role, 'technician', payload.id, 'UPDATE_TECHNICIAN', 'Data teknisi ' + payload.full_name + ' diperbarui.');
      return { ok: true, technician: existing };
    }
    const t = { ...payload, id: 'TC-' + String(techs.length + 1).padStart(2, '0') };
    techs.push(t);
    _set('bb_technicians', techs);
    log(byAdmin.id, byAdmin.full_name, byAdmin.role, 'technician', t.id, 'ADD_TECHNICIAN', 'Teknisi baru ' + t.full_name + ' ditambahkan.');
    return { ok: true, technician: t };
  }

  // ── Bookings ──────────────────────────────────────────────────────────────
  function getBookings(filter) {
    let list = _get('bb_bookings', []);
    if (!filter) return list;
    if (filter.customer_id) list = list.filter(b => b.customer_id === filter.customer_id);
    if (filter.status)      list = list.filter(b => b.status === filter.status);
    if (filter.area_id)     list = list.filter(b => b.area_id === filter.area_id);
    return list;
  }

  function getBooking(id) {
    const clean = String(id || '').trim().toUpperCase();
    return getBookings().find(b => b.id === clean) || null;
  }

  function createBooking(payload) {
    const now = new Date().toISOString();
    const booking = {
      id: genBookingId(),
      customer_id:          payload.customer_id,
      customer_name:        payload.customer_name,
      area_id:              payload.area_id,
      parent_booking_id:    payload.parent_booking_id || null,
      problem_description:  payload.problem_description,
      infestation_level:    payload.infestation_level,
      property_type:        payload.property_type,
      property_size_m2:     Number(payload.property_size_m2),
      service_address:      payload.service_address,
      preferred_date:       payload.preferred_date,
      preferred_time_slot:  payload.preferred_time_slot,
      eco_friendly:         !!payload.eco_friendly,
      frequency:            payload.frequency || 'sekali',
      additional_notes:     payload.additional_notes || '',
      services:             payload.services || [],
      total:                (payload.services || []).reduce((s, sv) => s + (sv.line_price * (sv.qty || 1)), 0),
      status:               'PENDING',
      created_at:           now,
    };
    const bookings = getBookings();
    bookings.push(booking);
    _set('bb_bookings', bookings);
    log(payload.customer_id, payload.customer_name, 'CUSTOMER', 'booking', booking.id, 'CREATE_BOOKING',
        'Booking baru dibuat untuk ' + (booking.services.map(s => s.name).join(', ') || '-'));
    notify(payload.customer_id, 'customer', booking.id, 'BOOKING_CREATED',
           'Booking Diterima', 'Booking ' + booking.id + ' berhasil dibuat. Menunggu konfirmasi admin.');
    return { ok: true, booking };
  }

  function _updateBookingStatus(id, newStatus, actor, actionKey, description) {
    const bookings = getBookings();
    const b = bookings.find(x => x.id === id);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    b.status = newStatus;
    b.updated_at = new Date().toISOString();
    _set('bb_bookings', bookings);
    if (actor) log(actor.id, actor.full_name, actor.role, 'booking', id, actionKey, description);
    return { ok: true, booking: b };
  }

  function confirmBooking(id, byAdmin) {
    const b = getBooking(id);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    if (b.status !== 'PENDING') return { ok: false, error: 'Hanya booking berstatus PENDING yang dapat dikonfirmasi.' };
    const result = _updateBookingStatus(id, 'CONFIRMED', byAdmin, 'CONFIRM_BOOKING',
                   'Booking ' + id + ' dikonfirmasi oleh ' + byAdmin.full_name);
    notify(b.customer_id, 'customer', id, 'BOOKING_CONFIRMED', 'Booking Dikonfirmasi',
           'Booking ' + id + ' telah dikonfirmasi. Teknisi segera dijadwalkan.');
    return result;
  }

  function cancelBooking(id, byAdmin, reason) {
    const b = getBooking(id);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    const restricted = ['ASSIGNED','EN_ROUTE','ON_SITE'];
    if (restricted.includes(b.status) && byAdmin.role !== 'MANAGER') {
      return { ok: false, error: 'Pembatalan booking yang sudah ditugaskan memerlukan akses Manager.' };
    }
    if (['COMPLETED','CLOSED','CANCELLED'].includes(b.status)) {
      return { ok: false, error: 'Booking ini sudah selesai atau dibatalkan.' };
    }
    // Batalkan assignment aktif jika ada
    const assign = getAssignmentByBooking(id);
    if (assign && assign.status !== 'CANCELLED') {
      const assignments = getAssignments();
      const a = assignments.find(x => x.id === assign.id);
      if (a) { a.status = 'CANCELLED'; _set('bb_assignments', assignments); }
    }
    const result = _updateBookingStatus(id, 'CANCELLED', byAdmin, 'CANCEL_BOOKING',
                   'Booking ' + id + ' dibatalkan oleh ' + byAdmin.full_name + (reason ? ': ' + reason : ''));
    notify(b.customer_id, 'customer', id, 'BOOKING_CANCELLED', 'Booking Dibatalkan',
           'Booking ' + id + ' telah dibatalkan.' + (reason ? ' Alasan: ' + reason : ''));
    return result;
  }

  function markPaid(bookingId, cardLast4, byCustomer) {
    const b = getBooking(bookingId);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    const inv = getInvoiceByBooking(bookingId);
    if (inv) {
      const invoices = getInvoices();
      const i = invoices.find(x => x.id === inv.id);
      if (i) { i.payment_status = 'PAID'; i.paid_at = new Date().toISOString(); _set('bb_invoices', invoices); }
    }
    log(byCustomer ? byCustomer.id : b.customer_id,
        byCustomer ? byCustomer.full_name : b.customer_name,
        'CUSTOMER', 'booking', bookingId, 'MARK_PAID',
        'Pembayaran booking ' + bookingId + ' berhasil (kartu *' + (cardLast4 || '****') + ')');
    return { ok: true };
  }

  // ── Assignments ───────────────────────────────────────────────────────────
  function getAssignments()        { return _get('bb_assignments', []); }
  function getAssignment(id)       { return getAssignments().find(a => a.id === id) || null; }

  function getAssignmentByBooking(bookingId) {
    return getAssignments().find(a => a.booking_id === bookingId && a.status !== 'CANCELLED') || null;
  }

  function assignTechnician(bookingId, technicianId, byAdmin, adminNotes) {
    const b = getBooking(bookingId);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    if (!['PENDING','CONFIRMED'].includes(b.status))
      return { ok: false, error: 'Booking sudah ditugaskan, sedang berjalan, atau ditutup.' };
    const tech = getTechnician(technicianId);
    if (!tech) return { ok: false, error: 'Teknisi tidak ditemukan.' };

    // Double-booking check (§10.4)
    const clash = getAssignments().some(a =>
      a.technician_id === technicianId &&
      a.scheduled_date === b.preferred_date &&
      a.scheduled_time === b.preferred_time_slot &&
      a.status !== 'CANCELLED'
    );
    if (clash) return {
      ok: false,
      error: `${tech.full_name} sudah memiliki jadwal pada ${b.preferred_date} ${b.preferred_time_slot}.`
    };

    // Batalkan assignment lama jika ada
    const existing = getAssignmentByBooking(bookingId);
    if (existing) {
      const assigns = getAssignments();
      const old = assigns.find(a => a.id === existing.id);
      if (old) { old.status = 'CANCELLED'; _set('bb_assignments', assigns); }
    }

    const totalDuration = b.services.reduce((sum, s) => {
      const st = getServiceType(s.service_type_id);
      return sum + (st ? st.duration_min * (s.qty || 1) : 0);
    }, 0);

    const assignment = {
      id: genAssignmentId(),
      booking_id:            bookingId,
      technician_id:         technicianId,
      assigned_by_admin_id:  byAdmin.id,
      scheduled_date:        b.preferred_date,
      scheduled_time:        b.preferred_time_slot,
      estimated_duration_minutes: totalDuration || 60,
      admin_notes:           adminNotes || '',
      status:                'SCHEDULED',
      created_at:            new Date().toISOString(),
    };

    const assigns = getAssignments();
    assigns.push(assignment);
    _set('bb_assignments', assigns);

    _updateBookingStatus(bookingId, 'ASSIGNED', null, null, null);
    const bookings = getBookings(); const bk = bookings.find(x => x.id === bookingId);
    if (bk) { bk.status = 'ASSIGNED'; bk.updated_at = new Date().toISOString(); _set('bb_bookings', bookings); }

    log(byAdmin.id, byAdmin.full_name, byAdmin.role, 'assignment', assignment.id, 'ASSIGN_TECHNICIAN',
        tech.full_name + ' ditugaskan ke booking ' + bookingId + ' pada ' + b.preferred_date + ' ' + b.preferred_time_slot);

    notify(b.customer_id, 'customer', bookingId, 'TECHNICIAN_ASSIGNED', 'Teknisi Ditugaskan',
           tech.full_name + ' akan menangani kunjungan Anda pada ' + b.preferred_date + ' pukul ' + b.preferred_time_slot);
    notify(technicianId, 'technician', bookingId, 'NEW_ASSIGNMENT', 'Penugasan Baru',
           'Anda ditugaskan ke ' + b.service_address + ' pada ' + b.preferred_date + ' pukul ' + b.preferred_time_slot);

    return { ok: true, assignment };
  }

  function updateAssignmentStatus(assignmentId, newStatus, byTechnician) {
    const assigns = getAssignments();
    const a = assigns.find(x => x.id === assignmentId);
    if (!a) return { ok: false, error: 'Penugasan tidak ditemukan.' };

    const prev = a.status;
    a.status = newStatus;
    a.updated_at = new Date().toISOString();
    _set('bb_assignments', assigns);

    const actionMap = {
      'EN_ROUTE': 'UPDATE_STATUS_ENROUTE',
      'ON_SITE':  'UPDATE_STATUS_ONSITE',
    };
    const bookingStatusMap = {
      'EN_ROUTE': 'EN_ROUTE',
      'ON_SITE':  'ON_SITE',
    };
    if (actionMap[newStatus]) {
      log(byTechnician.id, byTechnician.full_name, 'TECHNICIAN', 'assignment', assignmentId,
          actionMap[newStatus], prev + ' → ' + newStatus + ' untuk booking ' + a.booking_id);
      _updateBookingStatusRaw(a.booking_id, bookingStatusMap[newStatus]);
      notify(getBooking(a.booking_id)?.customer_id, 'customer', a.booking_id,
             newStatus === 'EN_ROUTE' ? 'TECH_EN_ROUTE' : 'TECH_ON_SITE',
             newStatus === 'EN_ROUTE' ? 'Teknisi Dalam Perjalanan' : 'Teknisi Tiba di Lokasi',
             newStatus === 'EN_ROUTE' ? 'Teknisi sedang menuju lokasi Anda.' : 'Teknisi sudah tiba dan siap bekerja.');
    }
    return { ok: true, assignment: a };
  }

  function _updateBookingStatusRaw(bookingId, status) {
    const bookings = getBookings();
    const b = bookings.find(x => x.id === bookingId);
    if (b) { b.status = status; b.updated_at = new Date().toISOString(); _set('bb_bookings', bookings); }
  }

  // ── Service Reports ───────────────────────────────────────────────────────
  function getReports()            { return _get('bb_reports', []); }
  function getReport(id)           { return getReports().find(r => r.id === id) || null; }
  function getReportByBooking(bookingId) {
    const assign = getAssignmentByBooking(bookingId);
    if (!assign) return null;
    return getReports().find(r => r.assignment_id === assign.id) || null;
  }
  function getReportByAssignment(assignmentId) {
    return getReports().find(r => r.assignment_id === assignmentId) || null;
  }

  function suggestedChemicals(bookingId) {
    const b = getBooking(bookingId);
    if (!b) return [];
    const acc = {};
    (b.services || []).forEach(s => {
      getBOM(s.service_type_id).forEach(line => {
        acc[line.item_id] = (acc[line.item_id] || 0) + line.qty_per_job * (s.qty || 1);
      });
    });
    return Object.keys(acc).map(item_id => ({
      item_id,
      qty_used: Math.round(acc[item_id] * 100) / 100,
      item: getInventoryItem(item_id),
    }));
  }

  function fileServiceReport(assignmentId, data, byTechnician) {
    const assignment = getAssignment(assignmentId);
    if (!assignment) return { ok: false, error: 'Penugasan tidak ditemukan.' };
    if (getReportByAssignment(assignmentId)) return { ok: false, error: 'Laporan untuk penugasan ini sudah ada.' };

    const chemicals = (data.chemicals || []).filter(c => c.item_id && Number(c.qty_used) > 0);

    const report = {
      id:                          genReportId(),
      assignment_id:               assignmentId,
      pest_types_found:            data.pest_types_found || [],
      actual_infestation_level:    data.actual_infestation_level,
      areas_treated:               data.areas_treated || [],
      treatment_methods:           data.treatment_methods || [],
      technician_recommendations:  data.technician_recommendations || '',
      internal_notes:              data.internal_notes || '',
      follow_up_needed:            !!data.follow_up_needed,
      recommended_follow_up_days:  data.recommended_follow_up_days || null,
      service_start_time:          data.service_start_time || null,
      service_end_time:            data.service_end_time || null,
      chemicals,
      created_at:                  new Date().toISOString(),
    };

    // Auto-decrement inventory (§10.5)
    chemicals.forEach(c => {
      adjustInventory(c.item_id, -Math.abs(c.qty_used), 'service report', report.id, null);
    });

    const reports = getReports();
    reports.push(report);
    _set('bb_reports', reports);

    // Update assignment status → COMPLETED
    const assigns = getAssignments();
    const a = assigns.find(x => x.id === assignmentId);
    if (a) { a.status = 'COMPLETED'; a.updated_at = new Date().toISOString(); _set('bb_assignments', assigns); }

    // Update booking status → COMPLETED
    _updateBookingStatusRaw(assignment.booking_id, 'COMPLETED');

    // Generate invoice
    generateInvoice(assignment.booking_id);

    log(byTechnician ? byTechnician.id : null,
        byTechnician ? byTechnician.full_name : null,
        'TECHNICIAN', 'report', report.id, 'SUBMIT_SERVICE_REPORT',
        'Laporan layanan untuk booking ' + assignment.booking_id + ' disubmit.');

    const b = getBooking(assignment.booking_id);
    if (b) {
      notify(b.customer_id, 'customer', assignment.booking_id, 'SERVICE_COMPLETED',
             'Layanan Selesai', 'Teknisi telah menyelesaikan pekerjaan. Silakan berikan ulasan Anda.');
    }

    return { ok: true, report };
  }

  // ── Invoices ──────────────────────────────────────────────────────────────
  function getInvoices()           { return _get('bb_invoices', []); }
  function getInvoice(id)          { return getInvoices().find(i => i.id === id) || null; }
  function getInvoiceByBooking(bookingId) {
    return getInvoices().find(i => i.booking_id === bookingId) || null;
  }

  function generateInvoice(bookingId) {
    if (getInvoiceByBooking(bookingId)) return getInvoiceByBooking(bookingId); // idempotent
    const b = getBooking(bookingId);
    if (!b) return null;
    const invoice = {
      id:                 genInvoiceId(),
      booking_id:         bookingId,
      customer_id:        b.customer_id,
      base_price:         b.total,
      additional_charges: 0,
      total_amount:       b.total,
      payment_status:     'UNPAID',
      issued_at:          new Date().toISOString(),
      paid_at:            null,
    };
    const invoices = getInvoices();
    invoices.push(invoice);
    _set('bb_invoices', invoices);
    log(null, null, 'SYSTEM', 'invoice', invoice.id, 'GENERATE_INVOICE',
        'Invoice ' + invoice.id + ' diterbitkan untuk booking ' + bookingId + ' (Rp ' + invoice.total_amount.toLocaleString('id-ID') + ')');
    return invoice;
  }

  // ── Feedback ──────────────────────────────────────────────────────────────
  function getFeedback(filter) {
    let list = _get('bb_feedback', []);
    if (!filter) return list;
    if (filter.customer_id) list = list.filter(f => f.customer_id === filter.customer_id);
    if (filter.booking_id)  list = list.filter(f => f.booking_id === filter.booking_id);
    return list;
  }

  function submitFeedback(payload, byCustomer) {
    const b = getBooking(payload.booking_id);
    if (!b) return { ok: false, error: 'Booking tidak ditemukan.' };
    if (!['COMPLETED','CLOSED'].includes(b.status))
      return { ok: false, error: 'Ulasan hanya bisa diberikan setelah layanan selesai.' };
    if (getFeedback({ booking_id: payload.booking_id }).length > 0)
      return { ok: false, error: 'Anda sudah memberikan ulasan untuk booking ini.' };

    const entry = {
      id:                    genFeedbackId(),
      booking_id:            payload.booking_id,
      customer_id:           byCustomer.id,
      customer_name:         byCustomer.full_name,
      overall_rating:        Number(payload.overall_rating),
      service_quality_rating: Number(payload.service_quality_rating || payload.overall_rating),
      technician_rating:     Number(payload.technician_rating || payload.overall_rating),
      comment:               payload.comment || '',
      is_problem_solved:     !!payload.is_problem_solved,
      would_recommend:       payload.would_recommend !== false,
      created_at:            new Date().toISOString(),
    };

    const feedbacks = _get('bb_feedback', []);
    feedbacks.push(entry);
    _set('bb_feedback', feedbacks);

    // Booking → CLOSED
    _updateBookingStatusRaw(payload.booking_id, 'CLOSED');

    log(byCustomer.id, byCustomer.full_name, 'CUSTOMER', 'feedback', entry.id, 'SUBMIT_FEEDBACK',
        'Ulasan ' + payload.overall_rating + '/5 bintang untuk booking ' + payload.booking_id);

    return { ok: true, feedback: entry };
  }

  function feedbackSummary() {
    const all = _get('bb_feedback', []);
    if (all.length === 0) return { count: 0, average: 0, distribution: {1:0,2:0,3:0,4:0,5:0} };
    const dist = {1:0, 2:0, 3:0, 4:0, 5:0};
    let sum = 0;
    all.forEach(f => { dist[f.overall_rating] = (dist[f.overall_rating] || 0) + 1; sum += f.overall_rating; });
    return { count: all.length, average: Math.round((sum / all.length) * 10) / 10, distribution: dist };
  }

  // ── Follow-up Booking ─────────────────────────────────────────────────────
  function generateFollowUpBooking(parentBookingId, byAdmin) {
    const parent = getBooking(parentBookingId);
    if (!parent) return { ok: false, error: 'Booking induk tidak ditemukan.' };
    if (!['COMPLETED'].includes(parent.status))
      return { ok: false, error: 'Follow-up hanya bisa dibuat dari booking yang sudah selesai (COMPLETED).' };

    const report = getReportByBooking(parentBookingId);
    const days   = (report && report.recommended_follow_up_days) ? report.recommended_follow_up_days : 30;
    const nextDate = new Date(parent.preferred_date);
    nextDate.setDate(nextDate.getDate() + days);
    const preferred_date = nextDate.toISOString().slice(0, 10);

    const followUp = {
      ...parent,
      id:               genBookingId(),
      parent_booking_id: parentBookingId,
      status:           'PENDING',
      created_at:       new Date().toISOString(),
      preferred_date,
    };
    delete followUp.updated_at;

    const bookings = getBookings();
    bookings.push(followUp);
    _set('bb_bookings', bookings);

    log(byAdmin.id, byAdmin.full_name, byAdmin.role, 'booking', followUp.id, 'GENERATE_FOLLOWUP',
        'Follow-up booking ' + followUp.id + ' dibuat dari ' + parentBookingId + ' (interval ' + days + ' hari)');

    notify(parent.customer_id, 'customer', followUp.id, 'FOLLOWUP_SCHEDULED', 'Follow-Up Dijadwalkan',
           'Booking follow-up ' + followUp.id + ' telah dibuat untuk ' + preferred_date);

    return { ok: true, booking: followUp };
  }

  // ── Audit ledger ──────────────────────────────────────────────────────────
  function getLedger(filter) {
    let list = _get('bb_ledger', []);
    if (!filter) return list;
    if (filter.actor_role)   list = list.filter(e => e.actor_role === filter.actor_role);
    if (filter.entity_type)  list = list.filter(e => e.entity_type === filter.entity_type);
    if (filter.actor_id)     list = list.filter(e => e.actor_id === filter.actor_id);
    if (filter.date_from)    list = list.filter(e => e.timestamp >= filter.date_from);
    if (filter.date_to)      list = list.filter(e => e.timestamp <= filter.date_to);
    return list;
  }

  // ── KPI & Analytics (§8) ─────────────────────────────────────────────────
  function getKpis() {
    const bookings  = getBookings();
    const today     = new Date().toISOString().slice(0, 10);
    const inventory = getInventory();
    const feedbacks = _get('bb_feedback', []);

    const byStatus = {};
    BB_DATA.BOOKING_STATUS.forEach(s => { byStatus[s] = 0; });
    let revenue = 0;
    let todayCount = 0;
    bookings.forEach(b => {
      byStatus[b.status] = (byStatus[b.status] || 0) + 1;
      if (['COMPLETED','CLOSED'].includes(b.status)) revenue += b.total || 0;
      if (b.created_at && b.created_at.startsWith(today)) todayCount++;
    });

    const lowStockCount = inventory.filter(i => i.qty_on_hand <= i.reorder_level).length;
    const avgRating = feedbacks.length
      ? Math.round(feedbacks.reduce((s,f) => s + f.overall_rating, 0) / feedbacks.length * 10) / 10
      : 0;

    return {
      total:         bookings.length,
      today:         todayCount,
      pending:       byStatus.PENDING  || 0,
      confirmed:     byStatus.CONFIRMED || 0,
      assigned:      byStatus.ASSIGNED  || 0,
      en_route:      byStatus.EN_ROUTE  || 0,
      on_site:       byStatus.ON_SITE   || 0,
      completed:     byStatus.COMPLETED || 0,
      closed:        byStatus.CLOSED    || 0,
      cancelled:     byStatus.CANCELLED || 0,
      revenue,
      lowStockCount,
      avgRating,
      feedbackCount: feedbacks.length,
    };
  }

  function statusMix() {
    const bookings = getBookings();
    const mix = {};
    bookings.forEach(b => { mix[b.status] = (mix[b.status] || 0) + 1; });
    return mix;
  }

  function topServices(limit) {
    const bookings = getBookings();
    const counts = {};
    bookings.forEach(b => (b.services || []).forEach(s => {
      counts[s.service_type_id] = (counts[s.service_type_id] || 0) + (s.qty || 1);
    }));
    return Object.entries(counts)
      .map(([id, count]) => ({ id, name: (getServiceType(id) || {}).name || id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit || 5);
  }

  function bookingsOverTime(days) {
    const n    = days || 7;
    const res  = [];
    const now  = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const count = getBookings().filter(b => b.created_at && b.created_at.startsWith(dateStr)).length;
      res.push({ date: dateStr, count });
    }
    return res;
  }

  // ── Init & Seed ───────────────────────────────────────────────────────────
  function seedDemo() {
    _set('bb_service_types', BB_DATA.SEED_SERVICE_TYPES);
    _set('bb_service_areas', BB_DATA.SEED_SERVICE_AREAS);
    _set('bb_inventory',     BB_DATA.SEED_INVENTORY.map(i => ({ ...i })));
    _set('bb_bom',           BB_DATA.SEED_BOM);
    _set('bb_technicians',   BB_DATA.SEED_TECHNICIANS.map(t => ({ ...t })));
    _set('bb_admins',        BB_DATA.SEED_ADMINS.map(a => ({ ...a })));
    _set('bb_customers',     BB_DATA.SEED_CUSTOMERS.map(c => ({ ...c })));
    _set('bb_bookings',      BB_DATA.SEED_BOOKINGS.map(b => ({ ...b })));
    _set('bb_assignments',   []);
    _set('bb_reports',       []);
    _set('bb_invoices',      []);
    _set('bb_feedback',      BB_DATA.SEED_FEEDBACK.map(f => ({ ...f })));
    _set('bb_notifications', []);
    _set('bb_ledger',        []);
    _set('bb_seq',           { booking: 9, customer: 3, assignment: 0, report: 0, invoice: 0, feedback: 6, audit: 0, notif: 0 });
    _set('bb_seeded',        true);
    console.log('[BugBuster] Demo data seeded.');
  }

  function resetDemo() {
    const keys = ['bb_customers','bb_admins','bb_technicians','bb_service_types','bb_service_areas',
                  'bb_inventory','bb_bom','bb_bookings','bb_assignments','bb_reports','bb_invoices',
                  'bb_feedback','bb_notifications','bb_ledger','bb_session','bb_seq','bb_seeded'];
    keys.forEach(k => localStorage.removeItem(k));
    seedDemo();
    console.log('[BugBuster] Demo reset complete.');
  }

  function init() {
    if (!_get('bb_seeded', false)) {
      seedDemo();
      return;
    }
    // Patch: seed was set before SEED_FEEDBACK was added — backfill silently
    if (_get('bb_feedback', []).length === 0 && BB_DATA.SEED_FEEDBACK.length > 0) {
      _set('bb_feedback', BB_DATA.SEED_FEEDBACK.map(f => ({ ...f })));
      const seq = _get('bb_seq', {});
      if (!seq.feedback) { seq.feedback = BB_DATA.SEED_FEEDBACK.length; _set('bb_seq', seq); }
    }
    // Patch: ensure SEED_CLOSED_BOOKINGS exist (added together with SEED_FEEDBACK)
    const bookings = _get('bb_bookings', []);
    const bookingIds = new Set(bookings.map(b => b.id));
    const missingClosed = BB_DATA.SEED_BOOKINGS.filter(b => b.status === 'CLOSED' && !bookingIds.has(b.id));
    if (missingClosed.length > 0) _set('bb_bookings', [...bookings, ...missingClosed.map(b => ({ ...b }))]);
  }

  // ── Public API ────────────────────────────────────────────────────────────
  return {
    // utils
    esc, validBookingId, luhnDigit, luhnValid,

    // auth
    login, logout, getSession,

    // catalog
    getServiceTypes, getServiceType, getServiceAreas, getServiceArea, getBOM,

    // inventory
    getInventory, getInventoryItem, adjustInventory,

    // users
    getCustomers, getCustomer, upsertCustomer,
    getAdmins, getAdmin,
    getTechnicians, getTechnician, upsertTechnician,

    // bookings
    getBookings, getBooking, createBooking,
    confirmBooking, cancelBooking, markPaid,

    // assignments
    getAssignments, getAssignment, getAssignmentByBooking,
    assignTechnician, updateAssignmentStatus,

    // reports
    getReports, getReport, getReportByBooking, getReportByAssignment,
    suggestedChemicals, fileServiceReport,

    // invoices
    getInvoices, getInvoice, getInvoiceByBooking, generateInvoice,

    // feedback
    getFeedback, submitFeedback, feedbackSummary,

    // follow-up
    generateFollowUpBooking,

    // notifications
    getNotifications, markNotifRead,

    // audit
    log, getLedger,

    // analytics
    getKpis, statusMix, topServices, bookingsOverTime,

    // init
    init, seedDemo, resetDemo,
  };
})();

window.Storage = Storage;
Storage.init();
