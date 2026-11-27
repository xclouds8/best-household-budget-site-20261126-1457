// DanaRumah — data.js
// Satu-satunya sumber data situs: semua halaman membaca dari modul ini.
// Angka November 2026 untuk keluarga Pratama (2 dewasa, 2 anak), dalam rupiah.
// Data awal (seed) dipakai saat localStorage masih kosong; perubahan pengguna
// disimpan ke localStorage dan selalu konsisten di semua halaman.

export const HOUSEHOLD = {
  name: 'Keluarga Pratama',
  members: 'Budi & Sari + 2 anak',
  city: 'Bandung',
  month: '2026-11',
  currency: 'IDR',
};

export const CATEGORIES = [
  { id: 'belanja',   name: 'Belanja Harian',  color: '#2e7d5b', icon: '🛒', budget: 3200000 },
  { id: 'makan',     name: 'Makan di Luar',   color: '#c2703d', icon: '🍜', budget: 1200000 },
  { id: 'transport', name: 'Transport',       color: '#3d6fb4', icon: '🚌', budget: 1500000 },
  { id: 'listrik',   name: 'Listrik & Air',   color: '#b49b2e', icon: '💡', budget: 950000 },
  { id: 'internet',  name: 'Internet & HP',   color: '#7a5fb0', icon: '📶', budget: 650000 },
  { id: 'hiburan',   name: 'Hiburan',         color: '#c25a7a', icon: '🎬', budget: 600000 },
  { id: 'kesehatan', name: 'Kesehatan',       color: '#3d9b8f', icon: '💊', budget: 800000 },
  { id: 'pendidikan',name: 'Pendidikan Anak', color: '#4a6fa5', icon: '📚', budget: 1800000 },
  { id: 'rumah',     name: 'Rumah Tangga',    color: '#8a6d4b', icon: '🏠', budget: 900000 },
  { id: 'cicilan',   name: 'Cicilan',         color: '#5b6470', icon: '🏦', budget: 1750000 },
];

export const INCOME_SOURCES = [
  { id: 'gaji-budi', name: 'Gaji Budi (kantor)', amount: 9500000 },
  { id: 'gaji-sari', name: 'Gaji Sari (guru)', amount: 4200000 },
  { id: 'freelance', name: 'Freelance desain Sari', amount: 1800000 },
  { id: 'jualan',    name: 'Jualan online', amount: 650000 },
];

// Transaksi November 2026. type: 'in' | 'out'. Tanggal ISO, desc bebas.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'in',  category: '',          desc: 'Gaji Budi (kantor)', amount: 9500000 },
  { id: 't02', date: '2026-11-01', type: 'in',  category: '',          desc: 'Gaji Sari (guru)', amount: 4200000 },
  { id: 't03', date: '2026-11-01', type: 'out', category: 'belanja',   desc: 'Belanja mingguan Pasar Ciroyom', amount: 685000 },
  { id: 't04', date: '2026-11-02', type: 'out', category: 'transport', desc: 'Bensin motor (2x isi)', amount: 120000 },
  { id: 't05', date: '2026-11-02', type: 'out', category: 'makan',     desc: 'Makan siang keluarga di warteg', amount: 95000 },
  { id: 't06', date: '2026-11-03', type: 'out', category: 'pendidikan',desc: 'SPP anak — Dimas (Nov)', amount: 850000 },
  { id: 't07', date: '2026-11-03', type: 'out', category: 'pendidikan',desc: 'SPP anak — Kirana (Nov)', amount: 750000 },
  { id: 't08', date: '2026-11-04', type: 'out', category: 'internet',  desc: 'Paket internet rumah 50 Mbps', amount: 350000 },
  { id: 't09', date: '2026-11-05', type: 'out', category: 'listrik',   desc: 'Token listrik 500 kWh', amount: 750000 },
  { id: 't10', date: '2026-11-06', type: 'out', category: 'belanja',   desc: 'Belanja bulanan supermarket', amount: 1125000 },
  { id: 't11', date: '2026-11-07', type: 'out', category: 'hiburan',   desc: 'Nonton bioskop + popcorn', amount: 215000 },
  { id: 't12', date: '2026-11-08', type: 'out', category: 'transport', desc: 'Ojek online (3x seminggu)', amount: 98000 },
  { id: 't13', date: '2026-11-09', type: 'out', category: 'rumah',     desc: 'Sabun, deterjen & tisu', amount: 185000 },
  { id: 't14', date: '2026-11-10', type: 'in',  category: '',          desc: 'Freelance desain logo Sari', amount: 1800000 },
  { id: 't15', date: '2026-11-10', type: 'out', category: 'cicilan',   desc: 'Cicilan motor NMAX', amount: 1250000 },
  { id: 't16', date: '2026-11-11', type: 'out', category: 'kesehatan', desc: 'Vitamin & obat flu Kirana', amount: 165000 },
  { id: 't17', date: '2026-11-12', type: 'out', category: 'belanja',   desc: 'Sayur & buah pasar pagi', amount: 245000 },
  { id: 't18', date: '2026-11-13', type: 'out', category: 'makan',     desc: 'Makan malam ayam geprek', amount: 132000 },
  { id: 't19', date: '2026-11-14', type: 'out', category: 'transport', desc: 'Tol + parkir akhir pekan', amount: 175000 },
  { id: 't20', date: '2026-11-15', type: 'out', category: 'internet',  desc: 'Pulsa & paket data HP', amount: 210000 },
  { id: 't21', date: '2026-11-16', type: 'out', category: 'belanja',   desc: 'Belanja mingguan + daging', amount: 520000 },
  { id: 't22', date: '2026-11-17', type: 'out', category: 'rumah',     desc: 'Service AC kamar anak', amount: 250000 },
  { id: 't23', date: '2026-11-18', type: 'out', category: 'pendidikan',desc: 'Buku latihan & alat tulis', amount: 195000 },
  { id: 't24', date: '2026-11-19', type: 'out', category: 'hiburan',   desc: 'Langganan streaming (2 layanan)', amount: 129000 },
  { id: 't25', date: '2026-11-20', type: 'in',  category: '',          desc: 'Jualan online (preloved)', amount: 650000 },
  { id: 't26', date: '2026-11-20', type: 'out', category: 'kesehatan', desc: 'Periksa gigi Dimas', amount: 350000 },
  { id: 't27', date: '2026-11-21', type: 'out', category: 'makan',     desc: 'Makan siang bakso + es teh', amount: 88000 },
  { id: 't28', date: '2026-11-22', type: 'out', category: 'belanja',   desc: 'Belanja mingguan pasar', amount: 445000 },
  { id: 't29', date: '2026-11-23', type: 'out', category: 'transport', desc: 'Bensin + servis ringan motor', amount: 310000 },
  { id: 't30', date: '2026-11-24', type: 'out', category: 'listrik',   desc: 'Tagihan air PDAM', amount: 185000 },
  { id: 't31', date: '2026-11-25', type: 'out', category: 'cicilan',   desc: 'Cicilan KPR (angsuran Nov)', amount: 500000 },
  { id: 't32', date: '2026-11-26', type: 'out', category: 'hiburan',   desc: 'Main ke taman bermain anak', amount: 240000 },
  { id: 't33', date: '2026-11-27', type: 'out', category: 'rumah',     desc: 'Ganti lampu & stop kontak', amount: 145000 },
];

export const SEED_BILLS = [
  { id: 'b1', name: 'Listrik PLN',        amount: 750000,  due: 5,  paid: true,  note: 'Token 500 kWh' },
  { id: 'b2', name: 'Internet rumah',     amount: 350000,  due: 8,  paid: true,  note: '50 Mbps' },
  { id: 'b3', name: 'Air PDAM',           amount: 185000,  due: 24, paid: true,  note: 'Pemakaian Nov' },
  { id: 'b4', name: 'BPJS Kesehatan',     amount: 280000,  due: 10, paid: true,  note: '4 anggota keluarga' },
  { id: 'b5', name: 'Cicilan motor NMAX', amount: 1250000, due: 15, paid: true,  note: 'Sisa 8 bulan' },
  { id: 'b6', name: 'Cicilan KPR',        amount: 500000,  due: 25, paid: true,  note: 'Angsuran ke-14' },
  { id: 'b7', name: 'SPP Dimas + Kirana', amount: 1600000, due: 3,  paid: true,  note: 'Sekolah dasar' },
  { id: 'b8', name: 'Iuran RT & sampah',  amount: 75000,   due: 28, paid: false, note: 'Jatuh tempo 28 Nov' },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Dana Darurat',   target: 15000000, saved: 9800000,  deadline: '2027-03-31', note: '3x pengeluaran bulanan' },
  { id: 'g2', name: 'Liburan Keluarga', target: 6000000, saved: 2450000, deadline: '2026-12-20', note: 'Liburan akhir tahun ke Yogyakarta' },
  { id: 'g3', name: 'DP Rumah Kedua', target: 50000000, saved: 12500000, deadline: '2028-06-30', note: 'Tabungan jangka panjang' },
  { id: 'g4', name: 'Laptop Dimas',   target: 8500000,  saved: 3200000,  deadline: '2027-01-15', note: 'Untuk belajar & tugas sekolah' },
];

// Ringkasan 6 bulan terakhir (untuk grafik tren di Laporan).
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 15400000, expense: 12850000 },
  { month: 'Jul 2026', income: 16150000, expense: 13400000 },
  { month: 'Agu 2026', income: 15900000, expense: 14120000 },
  { month: 'Sep 2026', income: 16350000, expense: 12980000 },
  { month: 'Okt 2026', income: 15800000, expense: 13750000 },
  { month: 'Nov 2026', income: 16150000, expense: 10757000 },
];

const STORAGE_KEY = 'danarumah-v1';

// Muat state: dari localStorage bila ada, kalau tidak dari seed di atas.
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) return parsed;
    }
  } catch { /* penyimpanan rusak atau diblokir: pakai seed */ }
  return freshState();
}

export function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* abaikan */ }
}

export function resetState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* abaikan */ }
  return freshState();
}

// ---- Hitungan turunan (dipakai semua halaman, jadi angkanya selalu sama) ----
export function totalsFor(transactions) {
  let income = 0, expense = 0;
  for (const t of transactions) {
    if (t.type === 'in') income += t.amount; else expense += t.amount;
  }
  return { income, expense, remaining: income - expense };
}

export function spentByCategory(transactions) {
  const map = {};
  for (const c of CATEGORIES) map[c.id] = 0;
  for (const t of transactions) {
    if (t.type === 'out' && t.category in map) map[t.category] += t.amount;
  }
  return map;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Lainnya', color: '#5b6470', icon: '•', budget: 0 };
}

export function formatRupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + n;
}

export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
