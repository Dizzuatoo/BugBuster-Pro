/* js/data.js — immutable seed catalog + demo data
 * Di-load sebelum storage.js. Tidak boleh ada write ke localStorage di sini.
 */

// ── Enums ─────────────────────────────────────────────────────────────────
const BOOKING_STATUS = ['PENDING','CONFIRMED','ASSIGNED','EN_ROUTE','ON_SITE','COMPLETED','CLOSED','CANCELLED'];
const ASSIGNMENT_STATUS = ['SCHEDULED','EN_ROUTE','ON_SITE','COMPLETED','CANCELLED'];
const TECH_STATUS = ['AVAILABLE','BUSY','OFF_DUTY'];
const INFESTATION_LEVELS = ['ringan','sedang','parah','sangat_parah'];
const PROPERTY_TYPES = ['rumah','apartemen','ruko','kantor','gudang','restoran','hotel','lainnya'];
const TIME_SLOTS = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
const FREQUENCIES = ['sekali','bulanan','triwulan','tahunan'];
const PEST_TYPES = ['kecoa','tikus','rayap','semut','nyamuk','lalat','kutu','tungau','kepinding','hama_lain'];
const TREATMENT_METHODS = ['fogging','spraying','baiting','gel_bait','dust_treatment','trapping','inspeksi'];

// ── Service Areas ─────────────────────────────────────────────────────────
const SEED_SERVICE_AREAS = [
  { id: 'SA001', area_name: 'Jakarta Pusat',   city: 'Jakarta' },
  { id: 'SA002', area_name: 'Jakarta Selatan',  city: 'Jakarta' },
  { id: 'SA003', area_name: 'Jakarta Utara',    city: 'Jakarta' },
  { id: 'SA004', area_name: 'Jakarta Timur',    city: 'Jakarta' },
  { id: 'SA005', area_name: 'Jakarta Barat',    city: 'Jakarta' },
  { id: 'SA006', area_name: 'Tangerang',         city: 'Banten' },
  { id: 'SA007', area_name: 'Bekasi',            city: 'Jawa Barat' },
  { id: 'SA008', area_name: 'Depok',             city: 'Jawa Barat' },
  { id: 'SA009', area_name: 'Bogor',             city: 'Jawa Barat' },
  { id: 'SA010', area_name: 'Tangerang Selatan', city: 'Banten' },
];

// ── Service Types ─────────────────────────────────────────────────────────
const SEED_SERVICE_TYPES = [
  {
    id: 'ST001',
    name: 'General Pest Control',
    description: 'Pengendalian hama umum mencakup kecoa, semut, lalat, dan serangga umum lainnya menggunakan metode spraying dan gel bait ramah lingkungan.',
    base_price: 350000,
    duration_min: 60,
    follow_up_rule: '90 hari',
    icon: '🐛',
    category: 'umum',
  },
  {
    id: 'ST002',
    name: 'Termite Treatment',
    description: 'Penanganan rayap dengan metode soil treatment dan baiting system untuk melindungi struktur bangunan dari kerusakan rayap bawah tanah maupun kayu.',
    base_price: 800000,
    duration_min: 120,
    follow_up_rule: '12 bulan',
    icon: '🪲',
    category: 'khusus',
  },
  {
    id: 'ST003',
    name: 'Rodent Control',
    description: 'Pengendalian tikus dan hewan pengerat menggunakan perangkap, umpan rodentisida, dan teknik proofing untuk mencegah masuk kembali.',
    base_price: 450000,
    duration_min: 90,
    follow_up_rule: '60 hari',
    icon: '🐀',
    category: 'umum',
  },
  {
    id: 'ST004',
    name: 'Mosquito Fogging',
    description: 'Fogging nyamuk outdoor dan indoor menggunakan insektisida yang aman dan tersertifikasi untuk pengendalian populasi nyamuk secara efektif.',
    base_price: 300000,
    duration_min: 45,
    follow_up_rule: '30 hari',
    icon: '🦟',
    category: 'umum',
  },
  {
    id: 'ST005',
    name: 'Bed Bug Elimination',
    description: 'Pembasmian kutu kasur (bed bug) secara menyeluruh dengan heat treatment dan chemical treatment; mencakup inspeksi mendetail di semua area tidur.',
    base_price: 1200000,
    duration_min: 180,
    follow_up_rule: '30 hari',
    icon: '🛏️',
    category: 'khusus',
  },
  {
    id: 'ST006',
    name: 'Cockroach Control',
    description: 'Pembasmian kecoa secara intensif dengan kombinasi gel bait dan dust treatment di semua celah dan sudut tersembunyi.',
    base_price: 400000,
    duration_min: 75,
    follow_up_rule: '60 hari',
    icon: '🪳',
    category: 'umum',
  },
  {
    id: 'ST007',
    name: 'Pest Inspection',
    description: 'Inspeksi menyeluruh seluruh area properti untuk mengidentifikasi jenis hama, tingkat infestasi, dan rekomendasi penanganan terbaik.',
    base_price: 200000,
    duration_min: 45,
    follow_up_rule: null,
    icon: '🔍',
    category: 'inspeksi',
  },
];

// ── Inventory Items ────────────────────────────────────────────────────────
const SEED_INVENTORY = [
  { id: 'INV-01', name: 'Fipronil 2.5% SC',        unit: 'liter',  qty_on_hand: 50.0,  reorder_level: 10.0 },
  { id: 'INV-02', name: 'Cypermethrin 10% EC',     unit: 'liter',  qty_on_hand: 40.0,  reorder_level: 8.0 },
  { id: 'INV-03', name: 'Brodifacoum 0.005% WB',   unit: 'kg',     qty_on_hand: 20.0,  reorder_level: 5.0 },
  { id: 'INV-04', name: 'Temephos 1% G',            unit: 'kg',     qty_on_hand: 30.0,  reorder_level: 5.0 },
  { id: 'INV-05', name: 'Imidacloprid Gel Bait',    unit: 'tube',   qty_on_hand: 120.0, reorder_level: 30.0 },
  { id: 'INV-06', name: 'Deltamethrin 2.5% WP',    unit: 'kg',     qty_on_hand: 25.0,  reorder_level: 5.0 },
  { id: 'INV-07', name: 'Dichlorvos 50% EC',        unit: 'liter',  qty_on_hand: 15.0,  reorder_level: 4.0 },
  { id: 'INV-08', name: 'Silica Gel Dust',           unit: 'kg',     qty_on_hand: 18.0,  reorder_level: 4.0 },
  { id: 'INV-09', name: 'Chlorpyrifos 20% EC',      unit: 'liter',  qty_on_hand: 35.0,  reorder_level: 7.0 },
  { id: 'INV-10', name: 'Permethrin 10% WP',        unit: 'kg',     qty_on_hand: 22.0,  reorder_level: 5.0 },
  { id: 'INV-11', name: 'Boric Acid Powder',         unit: 'kg',     qty_on_hand: 12.0,  reorder_level: 3.0 },
  { id: 'INV-12', name: 'Lem Tikus (Glue Trap)',    unit: 'pcs',    qty_on_hand: 200.0, reorder_level: 50.0 },
];

// ── Service BOM (Bill of Materials) ────────────────────────────────────────
// qty_per_job = kuantitas standar per satu pekerjaan (qty layanan = 1)
const SEED_BOM = {
  'ST001': [ // General Pest Control
    { item_id: 'INV-02', qty_per_job: 0.5 },   // Cypermethrin
    { item_id: 'INV-05', qty_per_job: 2.0 },   // Imidacloprid Gel
  ],
  'ST002': [ // Termite Treatment
    { item_id: 'INV-01', qty_per_job: 2.0 },   // Fipronil
    { item_id: 'INV-09', qty_per_job: 1.0 },   // Chlorpyrifos
  ],
  'ST003': [ // Rodent Control
    { item_id: 'INV-03', qty_per_job: 1.5 },   // Brodifacoum
    { item_id: 'INV-12', qty_per_job: 4.0 },   // Glue Trap
  ],
  'ST004': [ // Mosquito Fogging
    { item_id: 'INV-07', qty_per_job: 3.0 },   // Dichlorvos
    { item_id: 'INV-04', qty_per_job: 1.0 },   // Temephos
  ],
  'ST005': [ // Bed Bug Elimination
    { item_id: 'INV-06', qty_per_job: 0.5 },   // Deltamethrin
    { item_id: 'INV-08', qty_per_job: 1.0 },   // Silica Gel Dust
    { item_id: 'INV-11', qty_per_job: 0.5 },   // Boric Acid
  ],
  'ST006': [ // Cockroach Control
    { item_id: 'INV-05', qty_per_job: 3.0 },   // Imidacloprid Gel
    { item_id: 'INV-11', qty_per_job: 0.25 },  // Boric Acid
  ],
  'ST007': [], // Pest Inspection — no chemicals
};

// ── Technicians ────────────────────────────────────────────────────────────
const SEED_TECHNICIANS = [
  {
    id: 'TC-01',
    full_name: 'Ahmad Fauzi',
    email: 'ahmad@bugbuster.com',
    password: 'Ahmad@2024',
    phone: '081234567801',
    photo_url: 'https://i.pravatar.cc/150?u=TC-01',
    specializations: ['ST001','ST002','ST003'],
    areas: ['SA001','SA002','SA003'],
    status: 'AVAILABLE',
    joined_at: '2023-03-15T08:00:00.000Z',
  },
  {
    id: 'TC-02',
    full_name: 'Benny Kusuma',
    email: 'benny@bugbuster.com',
    password: 'Benny@2024',
    phone: '081234567802',
    photo_url: 'https://i.pravatar.cc/150?u=TC-02',
    specializations: ['ST004','ST005','ST006'],
    areas: ['SA002','SA004','SA005'],
    status: 'AVAILABLE',
    joined_at: '2023-05-20T08:00:00.000Z',
  },
  {
    id: 'TC-03',
    full_name: 'Dedi Santoso',
    email: 'dedi@bugbuster.com',
    password: 'Dedi@2024',
    phone: '081234567803',
    photo_url: 'https://i.pravatar.cc/150?u=TC-03',
    specializations: ['ST001','ST003','ST004','ST007'],
    areas: ['SA006','SA007','SA010'],
    status: 'AVAILABLE',
    joined_at: '2023-07-10T08:00:00.000Z',
  },
  {
    id: 'TC-04',
    full_name: 'Eko Prasetyo',
    email: 'eko@bugbuster.com',
    password: 'Eko@2024',
    phone: '081234567804',
    photo_url: 'https://i.pravatar.cc/150?u=TC-04',
    specializations: ['ST002','ST005','ST007'],
    areas: ['SA001','SA004','SA008'],
    status: 'AVAILABLE',
    joined_at: '2024-01-08T08:00:00.000Z',
  },
  {
    id: 'TC-05',
    full_name: 'Fajar Hidayat',
    email: 'fajar@bugbuster.com',
    password: 'Fajar@2024',
    phone: '081234567805',
    photo_url: 'https://i.pravatar.cc/150?u=TC-05',
    specializations: ['ST001','ST002','ST006'],
    areas: ['SA003','SA005','SA009'],
    status: 'AVAILABLE',
    joined_at: '2024-03-22T08:00:00.000Z',
  },
];

// ── Admins ─────────────────────────────────────────────────────────────────
const SEED_ADMINS = [
  {
    id: 'AD-01',
    full_name: 'Koordinator Admin',
    email: 'admin@bugbuster.com',
    password: 'Admin@2024',
    phone: '082100000001',
    role: 'coordinator',
  },
  {
    id: 'AD-02',
    full_name: 'Supervisor Manajer',
    email: 'supervisor@bugbuster.com',
    password: 'Super@2024',
    phone: '082100000002',
    role: 'manager',
  },
];

// ── Customers ──────────────────────────────────────────────────────────────
const SEED_CUSTOMERS = [
  {
    id: 'CU-2026-0001',
    full_name: 'Budi Santoso',
    email: 'budi@email.com',
    password: 'budi1234',
    phone: '08119000001',
    address: 'Jl. Menteng Raya No. 12, Jakarta Pusat',
    area_id: 'SA001',
    created_at: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'CU-2026-0002',
    full_name: 'Siti Rahayu',
    email: 'siti@email.com',
    password: 'siti1234',
    phone: '08119000002',
    address: 'Jl. Kemang Raya No. 45, Jakarta Selatan',
    area_id: 'SA002',
    created_at: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'CU-2026-0003',
    full_name: 'Agus Wijaya',
    email: 'agus@email.com',
    password: 'agus1234',
    phone: '08119000003',
    address: 'Jl. Kelapa Gading Blvd No. 8, Jakarta Utara',
    area_id: 'SA003',
    created_at: '2026-02-05T11:00:00.000Z',
  },
];

// ── Demo Bookings (pre-seeded untuk demo flow §14) ────────────────────────
const SEED_BOOKINGS = [
  {
    id: 'BK-2026-0001-1',
    customer_id: 'CU-2026-0001',
    customer_name: 'Budi Santoso',
    area_id: 'SA001',
    parent_booking_id: null,
    problem_description: 'Ada banyak kecoa di dapur dan kamar mandi, terutama malam hari.',
    infestation_level: 'sedang',
    property_type: 'rumah',
    property_size_m2: 120,
    service_address: 'Jl. Menteng Raya No. 12, Jakarta Pusat',
    preferred_date: '2026-06-25',
    preferred_time_slot: '09:00',
    eco_friendly: false,
    frequency: 'sekali',
    additional_notes: '',
    services: [{ service_type_id: 'ST001', name: 'General Pest Control', qty: 1, line_price: 350000 }],
    total: 350000,
    status: 'COMPLETED',
    created_at: '2026-06-10T08:00:00.000Z',
  },
  {
    id: 'BK-2026-0002-9',
    customer_id: 'CU-2026-0002',
    customer_name: 'Siti Rahayu',
    area_id: 'SA002',
    parent_booking_id: null,
    problem_description: 'Ditemukan rayap pada kusen pintu dan lantai kayu ruang keluarga.',
    infestation_level: 'parah',
    property_type: 'rumah',
    property_size_m2: 200,
    service_address: 'Jl. Kemang Raya No. 45, Jakarta Selatan',
    preferred_date: '2026-06-26',
    preferred_time_slot: '10:00',
    eco_friendly: true,
    frequency: 'tahunan',
    additional_notes: 'Tolong perhatikan area bawah tangga.',
    services: [{ service_type_id: 'ST002', name: 'Termite Treatment', qty: 1, line_price: 800000 }],
    total: 800000,
    status: 'PENDING',
    created_at: '2026-06-12T09:30:00.000Z',
  },
  {
    id: 'BK-2026-0003-7',
    customer_id: 'CU-2026-0003',
    customer_name: 'Agus Wijaya',
    area_id: 'SA003',
    parent_booking_id: null,
    problem_description: 'Ada tanda-tanda tikus di gudang dan dapur restoran.',
    infestation_level: 'parah',
    property_type: 'restoran',
    property_size_m2: 350,
    service_address: 'Jl. Kelapa Gading Blvd No. 8, Jakarta Utara',
    preferred_date: '2026-06-27',
    preferred_time_slot: '08:00',
    eco_friendly: false,
    frequency: 'bulanan',
    additional_notes: 'Restoran buka pukul 11, mohon selesai sebelum jam tersebut.',
    services: [
      { service_type_id: 'ST003', name: 'Rodent Control', qty: 1, line_price: 450000 },
      { service_type_id: 'ST007', name: 'Pest Inspection', qty: 1, line_price: 200000 },
    ],
    total: 650000,
    status: 'CONFIRMED',
    created_at: '2026-06-14T11:00:00.000Z',
  },
];

// ── Historical Closed Bookings (paired with SEED_FEEDBACK) ───────────────
const SEED_CLOSED_BOOKINGS = [
  {
    id: 'BK-2026-0004-5', customer_id: 'CU-2026-0004', customer_name: 'Rina Kusuma',
    area_id: 'SA001', parent_booking_id: null,
    problem_description: 'Kecoa banyak di dapur dan area penyimpanan makanan.',
    infestation_level: 'sedang', property_type: 'rumah', property_size_m2: 85,
    service_address: 'Jl. Cikini Raya No. 5, Jakarta Pusat',
    preferred_date: '2026-05-10', preferred_time_slot: '09:00',
    eco_friendly: true, frequency: 'triwulan', additional_notes: '',
    services: [{ service_type_id: 'ST001', name: 'General Pest Control', qty: 1, line_price: 350000 }],
    total: 350000, status: 'CLOSED', created_at: '2026-05-01T09:00:00.000Z',
  },
  {
    id: 'BK-2026-0005-2', customer_id: 'CU-2026-0005', customer_name: 'Doni Prasetyo',
    area_id: 'SA002', parent_booking_id: null,
    problem_description: 'Rayap ditemukan di kusen pintu utama dan lantai kayu.',
    infestation_level: 'parah', property_type: 'rumah', property_size_m2: 180,
    service_address: 'Jl. Patimura No. 8, Jakarta Selatan',
    preferred_date: '2026-05-12', preferred_time_slot: '10:00',
    eco_friendly: false, frequency: 'tahunan', additional_notes: '',
    services: [{ service_type_id: 'ST002', name: 'Termite Treatment', qty: 1, line_price: 800000 }],
    total: 800000, status: 'CLOSED', created_at: '2026-05-05T10:00:00.000Z',
  },
  {
    id: 'BK-2026-0006-0', customer_id: 'CU-2026-0006', customer_name: 'Maya Indah Sari',
    area_id: 'SA005', parent_booking_id: null,
    problem_description: 'Nyamuk sangat banyak terutama pagi dan sore hari.',
    infestation_level: 'sedang', property_type: 'rumah', property_size_m2: 95,
    service_address: 'Jl. Tomang Barat No. 22, Jakarta Barat',
    preferred_date: '2026-05-15', preferred_time_slot: '08:00',
    eco_friendly: false, frequency: 'bulanan', additional_notes: '',
    services: [{ service_type_id: 'ST004', name: 'Mosquito Fogging', qty: 1, line_price: 300000 }],
    total: 300000, status: 'CLOSED', created_at: '2026-05-08T08:00:00.000Z',
  },
  {
    id: 'BK-2026-0007-8', customer_id: 'CU-2026-0007', customer_name: 'Hartono Wijaya',
    area_id: 'SA007', parent_booking_id: null,
    problem_description: 'Kecoa muncul di dapur dan lemari pakaian apartemen.',
    infestation_level: 'sedang', property_type: 'apartemen', property_size_m2: 60,
    service_address: 'Perumahan Bekasi Indah Blok C No. 12, Bekasi',
    preferred_date: '2026-05-18', preferred_time_slot: '13:00',
    eco_friendly: false, frequency: 'sekali', additional_notes: '',
    services: [{ service_type_id: 'ST006', name: 'Cockroach Control', qty: 1, line_price: 400000 }],
    total: 400000, status: 'CLOSED', created_at: '2026-05-10T11:00:00.000Z',
  },
  {
    id: 'BK-2026-0008-6', customer_id: 'CU-2026-0008', customer_name: 'Dewi Susanti',
    area_id: 'SA010', parent_booking_id: null,
    problem_description: 'Tikus masuk ke dalam rumah lewat saluran pembuangan.',
    infestation_level: 'ringan', property_type: 'rumah', property_size_m2: 110,
    service_address: 'Jl. BSD Raya Utama No. 3, Tangerang Selatan',
    preferred_date: '2026-05-20', preferred_time_slot: '09:00',
    eco_friendly: true, frequency: 'sekali', additional_notes: '',
    services: [
      { service_type_id: 'ST003', name: 'Rodent Control', qty: 1, line_price: 450000 },
      { service_type_id: 'ST007', name: 'Pest Inspection', qty: 1, line_price: 200000 },
    ],
    total: 650000, status: 'CLOSED', created_at: '2026-05-12T09:00:00.000Z',
  },
  {
    id: 'BK-2026-0009-4', customer_id: 'CU-2026-0009', customer_name: 'Sandra Permata',
    area_id: 'SA002', parent_booking_id: null,
    problem_description: 'Bed bug di kasur dan sofa ruang keluarga sudah berbulan-bulan.',
    infestation_level: 'parah', property_type: 'rumah', property_size_m2: 140,
    service_address: 'Jl. Kemang Timur No. 15, Jakarta Selatan',
    preferred_date: '2026-05-22', preferred_time_slot: '10:00',
    eco_friendly: false, frequency: 'sekali', additional_notes: 'Tolong perhatikan area sofa juga.',
    services: [{ service_type_id: 'ST005', name: 'Bed Bug Elimination', qty: 1, line_price: 1200000 }],
    total: 1200000, status: 'CLOSED', created_at: '2026-05-15T10:00:00.000Z',
  },
];

// ── Seed Feedback (ulasan nyata dari booking yang sudah CLOSED) ───────────
const SEED_FEEDBACK = [
  {
    id: 'FB-2026-0001', booking_id: 'BK-2026-0004-5',
    customer_id: 'CU-2026-0004', customer_name: 'Rina Kusuma',
    overall_rating: 5, service_quality_rating: 5, technician_rating: 5,
    comment: 'Teknisi sangat profesional dan rapi. Hanya dalam 2 hari kecoa di dapur sudah tidak kelihatan sama sekali. Sangat puas dan pasti akan booking lagi!',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-11T14:30:00.000Z',
  },
  {
    id: 'FB-2026-0002', booking_id: 'BK-2026-0005-2',
    customer_id: 'CU-2026-0005', customer_name: 'Doni Prasetyo',
    overall_rating: 5, service_quality_rating: 5, technician_rating: 5,
    comment: 'Rayap sudah tuntas diatasi! Teknisi menjelaskan metode yang digunakan secara rinci dan memberikan rekomendasi perawatan lanjutan. Sangat direkomendasikan untuk masalah rayap.',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-13T10:00:00.000Z',
  },
  {
    id: 'FB-2026-0003', booking_id: 'BK-2026-0006-0',
    customer_id: 'CU-2026-0006', customer_name: 'Maya Indah Sari',
    overall_rating: 4, service_quality_rating: 4, technician_rating: 5,
    comment: 'Hasilnya cukup baik, nyamuk berkurang signifikan setelah fogging. Prosesnya sedikit lebih lama dari perkiraan tapi teknisinya ramah dan teliti. Akan coba lagi.',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-16T15:00:00.000Z',
  },
  {
    id: 'FB-2026-0004', booking_id: 'BK-2026-0007-8',
    customer_id: 'CU-2026-0007', customer_name: 'Hartono Wijaya',
    overall_rating: 5, service_quality_rating: 5, technician_rating: 5,
    comment: 'Luar biasa! Apartemen sudah bersih dari kecoa. Teknisi datang tepat waktu, bekerja bersih, dan tidak meninggalkan bau menyengat. Harga sangat sepadan dengan hasilnya.',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-19T11:00:00.000Z',
  },
  {
    id: 'FB-2026-0005', booking_id: 'BK-2026-0008-6',
    customer_id: 'CU-2026-0008', customer_name: 'Dewi Susanti',
    overall_rating: 4, service_quality_rating: 4, technician_rating: 4,
    comment: 'Tikus sudah berkurang drastis sejak pemasangan perangkap. Inspeksinya sangat menyeluruh — teknisi menemukan titik masuk yang tidak kami ketahui sebelumnya. Mantap!',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-21T14:00:00.000Z',
  },
  {
    id: 'FB-2026-0006', booking_id: 'BK-2026-0009-4',
    customer_id: 'CU-2026-0009', customer_name: 'Sandra Permata',
    overall_rating: 5, service_quality_rating: 5, technician_rating: 5,
    comment: 'Masalah bed bug yang sudah berbulan-bulan akhirnya selesai setelah sekali penanganan. Teknisi sangat berpengalaman dan teliti memeriksa setiap sudut. Terima kasih BugBuster Pro!',
    is_problem_solved: true, would_recommend: true, created_at: '2026-05-23T16:00:00.000Z',
  },
];

// ── Service Icons — SVG inner paths, recolorable via CSS currentColor ────────
// Disimpan terpisah dari bb_service_types (tidak masuk localStorage).
// Kunci = ServiceTypeID, nilai = inner path SVG elements (tanpa wrapper).
const SERVICE_ICONS = {
  'ST001': '<rect x="9" y="9" width="6" height="13" rx="1.5"/><path d="M9 9Q9 7 12 7Q15 7 15 9"/><path d="M12 7V5.5"/><path d="M10.5 5.5H13.5"/><path d="M13.5 5.5H17.5"/><path d="M17.5 4V7"/><circle cx="19" cy="4" r=".6" fill="currentColor"/><circle cx="20.5" cy="5.5" r=".6" fill="currentColor"/><circle cx="19" cy="7" r=".6" fill="currentColor"/><path d="M10 13H14"/>',
  'ST002': '<rect x="2" y="9" width="20" height="7" rx="1.5"/><path d="M2 12.5Q7 11.5 12 12.5Q17 13.5 22 12.5"/><circle cx="7" cy="11" r="1.5"/><circle cx="12.5" cy="14.5" r="1.5"/><circle cx="17.5" cy="11" r="1.5"/>',
  'ST003': '<ellipse cx="14" cy="15" rx="6" ry="5"/><ellipse cx="7" cy="15" rx="3.5" ry="3"/><circle cx="6.5" cy="10.5" r="3"/><path d="M20 15Q23 15 23 12Q23 9 21 9"/><circle cx="5.5" cy="14" r=".6" fill="currentColor"/><circle cx="3.5" cy="15.5" r=".5" fill="currentColor"/><path d="M4 14.5L2 13.5M4 15.5L2 15.5M4 16.5L2 17.5"/>',
  'ST004': '<ellipse cx="13.5" cy="15" rx="3" ry="6"/><path d="M11 13Q13.5 12.5 16 13M11 15Q13.5 14.5 16 15M11 17Q13.5 16.5 16 17"/><ellipse cx="10" cy="8.5" rx="2" ry="2.5"/><circle cx="8.5" cy="5.5" r="1.5"/><path d="M7.5 6.5L3 9.5"/><path d="M10 7Q7 5 5.5 7.5Q7 10 10 9.5"/><path d="M11 7Q14 5 15.5 7.5Q14 10 11 9.5"/><path d="M9 10L5.5 13M9.5 11.5L6 15M10 13L7 17"/><path d="M12 10L15.5 13M11.5 11.5L15 15M11 13L14 17"/>',
  'ST005': '<path d="M4 22V12M20 22V12"/><path d="M4 12H20"/><path d="M4 12V8Q4 7 5 7H19Q20 7 20 8V12"/><rect x="5" y="8" width="6" height="3.5" rx="1"/><ellipse cx="16.5" cy="16.5" rx="2.5" ry="2"/><circle cx="16.5" cy="14.5" r=".7"/><path d="M14 15.5L12.5 15M14 16.5L12 16.5M14 17.5L12.5 18"/><path d="M19 15.5L20.5 15M19 16.5L21 16.5M19 17.5L20.5 18"/>',
  'ST006': '<path d="M10.5 5Q7 3 5 2"/><path d="M13.5 5Q17 3 19 2"/><ellipse cx="12" cy="6.5" rx="2.5" ry="2"/><path d="M8.5 9.5Q8.5 8 12 8Q15.5 8 15.5 9.5L16 18Q16 20 12 20Q8 20 8 18Z"/><path d="M10 9.5L9.5 18M14 9.5L14.5 18"/><path d="M8.5 11.5L4 11M8 14.5L3 14.5M8.5 17.5L4 19"/><path d="M15.5 11.5L20 11M16 14.5L21 14.5M15.5 17.5L20 19"/>',
  'ST007': '<circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L21 21"/><ellipse cx="10" cy="11" rx="2" ry="3"/><circle cx="10" cy="7.5" r="1.2"/><path d="M9.3 6.5Q8 5.5 7 5"/><path d="M10.7 6.5Q12 5.5 13 5"/><path d="M8 9.5L6 9M8 11L5.5 11M8 12.5L6 13"/><path d="M12 9.5L14 9M12 11L14.5 11M12 12.5L14 13"/>',
};

// Ekspor ke window agar storage.js dan halaman lain bisa mengakses
window.BB_DATA = {
  BOOKING_STATUS, ASSIGNMENT_STATUS, TECH_STATUS,
  INFESTATION_LEVELS, PROPERTY_TYPES, TIME_SLOTS, FREQUENCIES,
  PEST_TYPES, TREATMENT_METHODS,
  SEED_SERVICE_AREAS, SEED_SERVICE_TYPES, SEED_INVENTORY, SEED_BOM,
  SEED_TECHNICIANS, SEED_ADMINS, SEED_CUSTOMERS,
  SEED_BOOKINGS: [...SEED_BOOKINGS, ...SEED_CLOSED_BOOKINGS],
  SEED_FEEDBACK,
  SERVICE_ICONS,
};

// Alias pendek yang dipakai validation.js
window.INFESTATION_LEVELS = INFESTATION_LEVELS;
window.PROPERTY_TYPES = PROPERTY_TYPES;
window.TIME_SLOTS = TIME_SLOTS;
