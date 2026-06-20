/* js/firebase-sync.js — lapisan sinkronisasi tipis ke Firebase RTDB (§10.3)
 *
 * Isi FIREBASE_CONFIG saat deploy — jangan commit kredensial nyata.
 * Jika config kosong (apiKey/databaseURL kosong), modul ini no-op:
 * app berjalan localStorage-only tanpa error (Hard Rule §13 #17).
 *
 * Array coercion: Firebase RTDB serialize array sebagai object saat sparse/empty.
 * storage.js._get() sudah menangani ini; sync listener hanya perlu menulis
 * nilai ke localStorage dan dispatch event — koreksi dilakukan di _get().
 */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAvrFhy30WZaxWbfAh9miojN6fMYYcKhlc",
  authDomain: "bugbuster-pro-fe973.firebaseapp.com",
  databaseURL: "https://bugbuster-pro-fe973-default-rtdb.firebaseio.com",
  projectId: "bugbuster-pro-fe973",
  storageBucket: "bugbuster-pro-fe973.firebasestorage.app",
  messagingSenderId: "27592363384",
  appId: "1:27592363384:web:b7cedc5c46b01163240c8d",
  measurementId: "G-P0C9MLXRN2"
};

const Sync = (() => {
  'use strict';

  let _enabled = false;
  let _db      = null;

  // Key yang disinkronkan — bb_seq, bb_seeded, bb_session TIDAK disinkronkan
  // (sekuens dan session lokal per device)
  const SYNC_KEYS = [
    'bb_customers', 'bb_admins', 'bb_technicians',
    'bb_inventory', 'bb_bookings', 'bb_assignments',
    'bb_reports', 'bb_invoices', 'bb_feedback',
    'bb_notifications', 'bb_ledger',
  ];

  function init() {
    // Graceful fallback: no-op jika config kosong (§10.3, Hard Rule #17)
    if (!FIREBASE_CONFIG.apiKey || !FIREBASE_CONFIG.databaseURL) {
      console.log('[BugBuster Sync] Firebase config kosong — berjalan localStorage-only.');
      return;
    }

    try {
      if (typeof firebase === 'undefined') {
        console.warn('[BugBuster Sync] Firebase SDK tidak ditemukan — periksa script tag di HTML.');
        return;
      }
      firebase.initializeApp(FIREBASE_CONFIG);
      _db      = firebase.database();
      _enabled = true;
      console.log('[BugBuster Sync] Firebase terhubung:', FIREBASE_CONFIG.databaseURL);

      // Dengarkan perubahan dari RTDB → update localStorage → dispatch event
      SYNC_KEYS.forEach(key => {
        _db.ref('store/' + key).on('value', snap => {
          let val = snap.val();

          // Normalkan object yang seharusnya array (array coercion — §10.3)
          if (val !== null && !Array.isArray(val) && typeof val === 'object') {
            const numericKeys = Object.keys(val).filter(k => !isNaN(Number(k)));
            if (numericKeys.length > 0) {
              val = numericKeys
                .sort((a, b) => Number(a) - Number(b))
                .map(k => val[k])
                .filter(v => v != null);
            }
          }

          if (val != null) {
            localStorage.setItem(key, JSON.stringify(val));
            // Beritahu UI agar re-render jika tampilan relevan sedang aktif
            window.dispatchEvent(new CustomEvent('bb:sync', { detail: { key } }));
          }
        }, err => {
          console.error('[BugBuster Sync] Listener error untuk', key, ':', err.message);
        });
      });

      console.log('[BugBuster Sync] Listener aktif untuk', SYNC_KEYS.length, 'key.');
    } catch (err) {
      console.error('[BugBuster Sync] Inisialisasi gagal:', err.message);
      // Graceful fallback — app tetap berjalan localStorage-only
      _enabled = false;
    }
  }

  // Dipanggil oleh Storage._set() setiap kali ada perubahan lokal
  function push(key, value) {
    if (!_enabled || !_db || !SYNC_KEYS.includes(key)) return;
    _db.ref('store/' + key).set(value).catch(err => {
      console.warn('[BugBuster Sync] Push gagal untuk', key, ':', err.message);
    });
  }

  return {
    init,
    push,
    get enabled() { return _enabled; },
  };
})();

window.Sync = Sync;
Sync.init();
