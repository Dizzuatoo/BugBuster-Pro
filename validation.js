/* js/validation.js — reusable validation engine (K&K Ch. 12 & 15)
 * Named test taxonomy dari §7.2. Tidak terikat ke satu form.
 * Dibaca setelah data.js dan storage.js.
 */

const Validate = (() => {
  'use strict';

  // ── Named atomic tests (§7.2) ─────────────────────────────────────────────
  const isBlank  = (v) => v == null || String(v).trim() === '';
  const len      = (v, min, max) => { const n = String(v ?? '').trim().length; return n >= min && n <= max; };
  const digits   = (v) => /^[0-9]+$/.test(String(v ?? '').replace(/[\s+\-() -‏]/g, ''));
  const inRange  = (v, min, max) => { const n = Number(v); return !isNaN(n) && n >= min && n <= max; };
  const oneOf    = (v, set) => Array.isArray(set) && set.indexOf(v) !== -1;
  const notPast  = (d) => {
    if (!d) return false;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return new Date(d) >= today;
  };
  const email    = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v ?? '').trim());
  const phone    = (v) => {
    const cleaned = String(v ?? '').replace(/[\s+\-() -‏]/g, '');
    return /^[0-9]{8,15}$/.test(cleaned);
  };
  const numeric  = (v) => !isNaN(Number(v)) && String(v).trim() !== '';
  const positive = (v) => numeric(v) && Number(v) > 0;
  const cardNum  = (v) => {
    // Luhn check untuk nomor kartu kredit (16 digit, spasi diperbolehkan)
    const digits = String(v ?? '').replace(/\s/g, '');
    if (!/^\d{16}$/.test(digits)) return false;
    return Storage.luhnValid(digits);
  };

  // ── Booking form (§7.2) ──────────────────────────────────────────────────
  function booking(p) {
    const e = {};
    const areas = Storage.getServiceAreas().map(a => a.id);

    if (isBlank(p.full_name))
      e.full_name = 'Nama wajib diisi.';
    else if (!len(p.full_name, 2, 60))
      e.full_name = 'Nama harus 2–60 karakter.';

    if (isBlank(p.phone))
      e.phone = 'Nomor telepon wajib diisi.';
    else if (!phone(p.phone))
      e.phone = 'Nomor telepon tidak valid (harus 8–15 digit angka).';

    if (isBlank(p.email))
      e.email = 'Email wajib diisi.';
    else if (!email(p.email))
      e.email = 'Format email tidak valid.';

    if (isBlank(p.service_address))
      e.service_address = 'Alamat layanan wajib diisi.';
    else if (!len(p.service_address, 10, 200))
      e.service_address = 'Alamat layanan harus 10–200 karakter.';

    if (isBlank(p.area_id))
      e.area_id = 'Pilih area layanan.';
    else if (!oneOf(p.area_id, areas))
      e.area_id = 'Pilih area layanan yang valid.';

    if (!p.services || !Array.isArray(p.services) || p.services.length === 0)
      e.services = 'Pilih minimal satu layanan.';
    else if (p.services.some(s => !Storage.getServiceType(s.service_type_id || s.id)))
      e.services = 'Terdapat layanan yang tidak dikenali.';

    if (isBlank(p.property_type))
      e.property_type = 'Pilih tipe properti.';
    else if (!oneOf(p.property_type, window.PROPERTY_TYPES || []))
      e.property_type = 'Tipe properti tidak valid.';

    if (isBlank(p.property_size_m2))
      e.property_size_m2 = 'Luas properti wajib diisi.';
    else if (!digits(p.property_size_m2))
      e.property_size_m2 = 'Luas properti harus berupa angka.';
    else if (!inRange(p.property_size_m2, 1, 100000))
      e.property_size_m2 = 'Luas properti harus antara 1–100.000 m².';

    if (isBlank(p.infestation_level))
      e.infestation_level = 'Pilih tingkat infestasi.';
    else if (!oneOf(p.infestation_level, window.INFESTATION_LEVELS || []))
      e.infestation_level = 'Tingkat infestasi tidak valid.';

    if (isBlank(p.problem_description))
      e.problem_description = 'Deskripsi masalah wajib diisi.';
    else if (!len(p.problem_description, 10, 500))
      e.problem_description = 'Deskripsi masalah harus 10–500 karakter.';

    if (isBlank(p.preferred_date))
      e.preferred_date = 'Pilih tanggal layanan.';
    else if (!notPast(p.preferred_date))
      e.preferred_date = 'Tanggal tidak boleh sebelum hari ini.';

    if (isBlank(p.preferred_time_slot))
      e.preferred_time_slot = 'Pilih jam layanan.';
    else if (!oneOf(p.preferred_time_slot, window.TIME_SLOTS || []))
      e.preferred_time_slot = 'Jam layanan tidak valid.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Checkout / payment form ───────────────────────────────────────────────
  function payment(p) {
    const e = {};

    if (isBlank(p.card_number))
      e.card_number = 'Nomor kartu wajib diisi.';
    else if (!cardNum(p.card_number))
      e.card_number = 'Nomor kartu tidak valid. Coba 4242 4242 4242 4242.';

    if (isBlank(p.card_holder))
      e.card_holder = 'Nama pemegang kartu wajib diisi.';
    else if (!len(p.card_holder, 3, 60))
      e.card_holder = 'Nama harus 3–60 karakter.';

    if (isBlank(p.expiry))
      e.expiry = 'Masa berlaku wajib diisi.';
    else if (!/^\d{2}\/\d{2}$/.test(p.expiry))
      e.expiry = 'Format masa berlaku harus MM/YY.';

    if (isBlank(p.cvv))
      e.cvv = 'CVV wajib diisi.';
    else if (!/^\d{3,4}$/.test(String(p.cvv).trim()))
      e.cvv = 'CVV harus 3–4 digit angka.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Service report form (§7.2) ────────────────────────────────────────────
  function serviceReport(d) {
    const e = {};

    if (!d.pest_types_found || !Array.isArray(d.pest_types_found) || d.pest_types_found.length === 0)
      e.pest_types_found = 'Pilih minimal satu jenis hama yang ditemukan.';

    if (isBlank(d.actual_infestation_level))
      e.actual_infestation_level = 'Pilih tingkat infestasi aktual.';
    else if (!oneOf(d.actual_infestation_level, window.INFESTATION_LEVELS || []))
      e.actual_infestation_level = 'Tingkat infestasi tidak valid.';

    if (!d.areas_treated || !Array.isArray(d.areas_treated) || d.areas_treated.length === 0)
      e.areas_treated = 'Pilih minimal satu area yang dirawat.';

    if (!d.treatment_methods || !Array.isArray(d.treatment_methods) || d.treatment_methods.length === 0)
      e.treatment_methods = 'Pilih minimal satu metode treatment.';

    // Cross-reference: bahan kimia harus ada di inventory
    const chemErrors = [];
    (d.chemicals || []).forEach((c, idx) => {
      const item = Storage.getInventoryItem(c.item_id);
      if (!item) {
        chemErrors.push(`Bahan kimia #${idx + 1} tidak dikenali.`);
      } else if (!(Number(c.qty_used) > 0)) {
        chemErrors.push(`Jumlah pemakaian ${item.name} harus lebih dari 0.`);
      } else if (Number(c.qty_used) > item.qty_on_hand) {
        chemErrors.push(`Jumlah ${item.name} (${c.qty_used} ${item.unit}) melebihi stok tersedia (${item.qty_on_hand} ${item.unit}).`);
      }
    });
    if (chemErrors.length > 0) e.chemicals = chemErrors.join(' ');

    if (d.technician_recommendations && !len(d.technician_recommendations, 0, 1000))
      e.technician_recommendations = 'Rekomendasi maksimal 1000 karakter.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Feedback form ─────────────────────────────────────────────────────────
  function feedback(d) {
    const e = {};

    if (isBlank(d.overall_rating))
      e.overall_rating = 'Pilih rating keseluruhan.';
    else if (!inRange(d.overall_rating, 1, 5))
      e.overall_rating = 'Rating harus antara 1–5 bintang.';

    if (d.service_quality_rating && !inRange(d.service_quality_rating, 1, 5))
      e.service_quality_rating = 'Rating kualitas harus 1–5.';

    if (d.technician_rating && !inRange(d.technician_rating, 1, 5))
      e.technician_rating = 'Rating teknisi harus 1–5.';

    if (d.comment && !len(d.comment, 0, 1000))
      e.comment = 'Komentar maksimal 1000 karakter.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Booking ID lookup (check digit, §6) ───────────────────────────────────
  function bookingIdLookup(id) {
    const e = {};
    if (isBlank(id)) {
      e.lookup = 'Masukkan ID booking Anda.';
    } else if (!Storage.validBookingId(id.trim())) {
      e.lookup = 'ID booking tidak valid (gagal cek digit) — periksa kembali.';
    } else if (!Storage.getBooking(id.trim().toUpperCase())) {
      e.lookup = 'Booking dengan ID tersebut tidak ditemukan.';
    }
    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Assignment form (admin) ───────────────────────────────────────────────
  function assignment(p) {
    const e = {};

    if (isBlank(p.technician_id))
      e.technician_id = 'Pilih teknisi.';
    else if (!Storage.getTechnician(p.technician_id))
      e.technician_id = 'Teknisi tidak ditemukan.';

    if (isBlank(p.booking_id))
      e.booking_id = 'Pilih booking.';
    else if (!Storage.getBooking(p.booking_id))
      e.booking_id = 'Booking tidak ditemukan.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Login form ────────────────────────────────────────────────────────────
  function loginForm(p) {
    const e = {};

    if (isBlank(p.email))
      e.email = 'Email wajib diisi.';
    else if (!email(p.email))
      e.email = 'Format email tidak valid.';

    if (isBlank(p.password))
      e.password = 'Password wajib diisi.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── Inventory restock form ────────────────────────────────────────────────
  function inventoryRestock(p) {
    const e = {};

    if (isBlank(p.item_id))
      e.item_id = 'Pilih item inventory.';
    else if (!Storage.getInventoryItem(p.item_id))
      e.item_id = 'Item tidak ditemukan.';

    if (isBlank(p.qty))
      e.qty = 'Jumlah restock wajib diisi.';
    else if (!positive(p.qty))
      e.qty = 'Jumlah harus lebih dari 0.';

    return { valid: Object.keys(e).length === 0, errors: e };
  }

  // ── DOM helpers ────────────────────────────────────────────────────────────
  function showErrors(scope, errors) {
    clearErrors(scope);
    let firstEl = null;
    Object.keys(errors).forEach(field => {
      const target = scope.querySelector(`[data-field="${field}"], [name="${field}"], #field-${field}`);
      const anchor = target ? (target.closest('.form-row') || target.parentElement) : null;
      if (anchor) {
        const msg = document.createElement('p');
        msg.className = 'field-error';
        msg.setAttribute('role', 'alert');
        msg.textContent = errors[field];
        anchor.appendChild(msg);
        if (target) { target.classList.add('has-error'); target.setAttribute('aria-invalid', 'true'); }
        if (!firstEl) firstEl = target || anchor;
      }
    });
    if (firstEl && firstEl.scrollIntoView) {
      firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function clearErrors(scope) {
    scope.querySelectorAll('.field-error').forEach(el => el.remove());
    scope.querySelectorAll('.has-error').forEach(el => {
      el.classList.remove('has-error');
      el.removeAttribute('aria-invalid');
    });
  }

  function showFieldError(scope, field, message) {
    showErrors(scope, { [field]: message });
  }

  // ── Public API ─────────────────────────────────────────────────────────────
  return {
    booking,
    payment,
    serviceReport,
    feedback,
    bookingIdLookup,
    assignment,
    loginForm,
    inventoryRestock,
    showErrors,
    clearErrors,
    showFieldError,
    tests: { isBlank, len, digits, inRange, oneOf, notPast, email, phone, numeric, positive, cardNum },
  };
})();

window.Validate = Validate;
