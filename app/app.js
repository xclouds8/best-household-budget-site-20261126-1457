// DanaRumah — app.js
// Aplikasi satu halaman dengan hash route: #/dashboard, #/transaksi,
// #/anggaran, #/target, #/laporan. Semua halaman membaca state yang sama
// dari data.js, jadi angka di dashboard, anggaran, dan laporan selalu cocok.

import {
  HOUSEHOLD, CATEGORIES, INCOME_SOURCES, MONTHLY_HISTORY,
  loadState, saveState, resetState, totalsFor, spentByCategory,
  categoryById, formatRupiah, formatShort, formatDate,
} from './data.js';
import { donutChart, budgetBars, trendBars } from './charts.js';

let state = loadState();
let viewMonth = 'Nov 2026';
let txFilter = { q: '', cat: 'semua', type: 'semua' };
let editingId = null;

const root = document.getElementById('app');
const monthLabel = document.getElementById('month-label');

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function monthTotals() {
  if (viewMonth === 'Nov 2026') return totalsFor(state.transactions);
  const m = MONTHLY_HISTORY.find((x) => x.month === viewMonth);
  return m ? { income: m.income, expense: m.expense, remaining: m.income - m.expense } : { income: 0, expense: 0, remaining: 0 };
}

function route() {
  const hash = location.hash || '#/dashboard';
  const page = hash.replace('#/', '').split('?')[0] || 'dashboard';
  // Pindah halaman selalu menutup menu ponsel (bila sedang terbuka).
  const nl = document.getElementById('nav-links');
  const nt = document.getElementById('nav-toggle');
  if (nl) nl.classList.remove('open');
  if (nt) nt.setAttribute('aria-expanded', 'false');
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + page);
  });
  if (page === 'transaksi') renderTransactions();
  else if (page === 'anggaran') renderBudgets();
  else if (page === 'target') renderGoals();
  else if (page === 'laporan') renderReport();
  else renderDashboard();
  window.scrollTo(0, 0);
}

// ---------------- Dashboard ----------------
function renderDashboard() {
  const t = monthTotals();
  const spent = spentByCategory(state.transactions);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const saveRate = t.income > 0 ? Math.round((t.remaining / t.income) * 100) : 0;
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const topCats = slices.slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const monthOptions = MONTHLY_HISTORY.map((m) =>
    '<option value="' + m.month + '"' + (m.month === viewMonth ? ' selected' : '') + '>' + m.month + '</option>').join('');

  root.innerHTML =
    '<div class="page-head"><div><h1>Dashboard ' + esc(HOUSEHOLD.name) + '</h1>' +
    '<p class="lede">Ringkasan keuangan keluarga bulan ini: pemasukan, pengeluaran, sisa uang, dan tagihan yang menunggu.</p></div>' +
    '<label class="small">Bulan<select id="month-select" style="margin-left:8px;width:auto;display:inline-block">' + monthOptions + '</select></label></div>' +
    '<div class="grid-4">' +
    statCard('in', 'Pemasukan', formatRupiah(t.income), 'Gaji + freelance + jualan') +
    statCard('out', 'Pengeluaran', formatRupiah(t.expense), 'Dari ' + state.transactions.filter((x) => x.type === 'out').length + ' transaksi') +
    statCard('save', 'Sisa Uang', formatRupiah(t.remaining), saveRate + '% dari pemasukan ditabung') +
    '<div class="stat"><div class="stat-label">Tagihan Belum Lunas</div><div class="stat-value">' + unpaid.length + ' tagihan</div><div class="stat-note">' + (unpaidTotal > 0 ? formatRupiah(unpaidTotal) + ' menunggu dibayar' : 'Semua tagihan lunas') + '</div>' +
    (unpaid.length ? '<button class="stat-action" id="pay-bill-btn" type="button">Tandai lunas: ' + esc(unpaid[0].name) + ' →</button>' : '') + '</div>' +
    '</div>' +
    '<div class="grid-2"><section class="card"><h2>Pengeluaran per Kategori</h2>' +
    (viewMonth === 'Nov 2026'
      ? donutChart(slices, 'Total keluar', formatRupiah(t.expense)) +
        '<div class="legend">' + topCats.map((s) => '<span><i style="background:' + s.color + '"></i>' + esc(s.label) + ' — ' + formatShort(s.value) + '</span>').join('') + '</div>'
      : '<p class="muted">Rincian kategori tersedia untuk November 2026. Pilih November 2026 di atas untuk melihat diagramnya.</p>') +
    '</section>' +
    '<section class="card"><h2>Anggaran vs Aktual</h2>' +
    '<p class="muted small">Total anggaran ' + formatRupiah(budgetTotal) + ' · terpakai ' + formatRupiah(t.expense) + ' (' + Math.round((t.expense / budgetTotal) * 100) + '%)</p>' +
    budgetBars(CATEGORIES.map((c) => ({ name: c.name, color: c.color, budget: c.budget, spent: spent[c.id] })).sort((a, b) => b.spent - a.spent).slice(0, 6)) +
    '<p><a href="#/anggaran">Lihat semua kategori →</a></p></section></div>' +
    '<div class="grid-2"><section class="card"><h2>Tagihan Rutin</h2>' +
    state.bills.slice(0, 5).map(billRow).join('') +
    '<p><a href="#/anggaran">Kelola semua tagihan →</a></p></section>' +
    '<section class="card"><h2>Transaksi Terakhir</h2><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Jumlah</th></tr></thead><tbody>' +
    recent.map((tx) => '<tr><td>' + formatDate(tx.date) + '</td><td>' + esc(tx.desc) + '</td><td class="num ' + (tx.type === 'in' ? 'amount-in' : 'amount-out') + '">' + (tx.type === 'in' ? '+' : '−') + ' ' + formatRupiah(tx.amount) + '</td></tr>').join('') +
    '</tbody></table><p><a href="#/transaksi">Lihat semua transaksi →</a></p></section></div>' +
    '<div class="tip"><strong>Tips bulan ini:</strong> sisa uang ' + formatRupiah(t.remaining) + ' (' + saveRate + '% pemasukan). ' +
    (saveRate >= 20 ? 'Tabungan sudah di atas target 20% — pertahankan, dan pindahkan ke Dana Darurat.' : 'Tabungan di bawah target 20%. Cek kategori Makan di Luar dan Hiburan di halaman Anggaran.') + '</div>';

  document.getElementById('month-select').addEventListener('change', (e) => {
    viewMonth = e.target.value;
    renderDashboard();
  });
  const payBtn = document.getElementById('pay-bill-btn');
  if (payBtn) payBtn.addEventListener('click', () => {
    const first = state.bills.find((b) => !b.paid);
    if (first && confirm('Tandai "' + first.name + '" (' + formatRupiah(first.amount) + ') sebagai lunas?')) {
      first.paid = true;
      saveState(state);
      renderDashboard();
    }
  });
}

function statCard(kind, label, value, note) {
  return '<div class="stat ' + kind + '"><div class="stat-label">' + esc(label) + '</div><div class="stat-value">' + esc(value) + '</div><div class="stat-note">' + esc(note) + '</div></div>';
}

function billRow(b) {
  return '<div class="bill"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-note">Jatuh tempo tgl ' + b.due + ' · ' + esc(b.note) + '</div></div>' +
    '<div style="text-align:right"><div class="bill-amount">' + formatRupiah(b.amount) + '</div>' +
    '<span class="badge ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Lunas' : 'Belum lunas') + '</span></div></div>';
}

// ---------------- Transaksi ----------------
function renderTransactions() {
  const t = totalsFor(state.transactions);
  const catOptions = ['<option value="semua">Semua kategori</option>']
    .concat(CATEGORIES.map((c) => '<option value="' + c.id + '"' + (txFilter.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>')).join('');
  const list = filteredTransactions();
  root.innerHTML =
    '<div class="page-head"><div><h1>Transaksi</h1><p class="lede">Semua pemasukan dan pengeluaran November 2026. Tambah, ubah, atau hapus — angka di dashboard ikut berubah.</p></div>' +
    '<span class="small muted">' + list.length + ' dari ' + state.transactions.length + ' transaksi</span></div>' +
    '<div class="grid-3">' +
    statCard('in', 'Total Masuk', formatRupiah(t.income), INCOME_SOURCES.length + ' sumber pemasukan') +
    statCard('out', 'Total Keluar', formatRupiah(t.expense), state.transactions.filter((x) => x.type === 'out').length + ' pengeluaran') +
    statCard('save', 'Sisa', formatRupiah(t.remaining), 'Selisih masuk − keluar') +
    '</div>' +
    '<section class="card"><h2>' + (editingId ? 'Ubah Transaksi' : 'Tambah Transaksi') + '</h2>' +
    '<form id="tx-form"><input type="hidden" id="tx-id" value="' + (editingId || '') + '">' +
    '<div class="row"><label>Tanggal<input type="date" id="tx-date" required value="' + (editingId ? (state.transactions.find((x) => x.id === editingId) || {}).date || '2026-11-27' : '2026-11-27') + '"></label>' +
    '<label>Jenis<select id="tx-type"><option value="out"' + (editingId && (state.transactions.find((x) => x.id === editingId) || {}).type === 'out' ? ' selected' : '') + '>Pengeluaran</option><option value="in"' + (editingId && (state.transactions.find((x) => x.id === editingId) || {}).type === 'in' ? ' selected' : '') + '>Pemasukan</option></select></label></div>' +
    '<div class="row"><label>Keterangan<input type="text" id="tx-desc" required maxlength="80" placeholder="cth. Belanja mingguan pasar" value="' + (editingId ? esc((state.transactions.find((x) => x.id === editingId) || {}).desc || '') : '') + '"></label>' +
    '<label>Jumlah (Rp)<input type="number" id="tx-amount" required min="1000" step="1000" placeholder="cth. 250000" value="' + (editingId ? (state.transactions.find((x) => x.id === editingId) || {}).amount || '' : '') + '"></label></div>' +
    '<label>Kategori<select id="tx-cat">' + CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<div class="btn-row"><button class="btn" type="submit">' + (editingId ? 'Simpan Perubahan' : 'Tambah Transaksi') + '</button>' +
    (editingId ? '<button class="btn secondary" type="button" id="tx-cancel">Batal</button>' : '') + '</div></form></section>' +
    '<section class="card"><h2>Daftar Transaksi</h2>' +
    '<div class="toolbar"><label>Cari<input type="search" id="f-q" placeholder="cth. pasar, gaji, listrik" value="' + esc(txFilter.q) + '"></label>' +
    '<label>Kategori<select id="f-cat">' + catOptions + '</select></label>' +
    '<label>Jenis<select id="f-type"><option value="semua">Semua</option><option value="in"' + (txFilter.type === 'in' ? ' selected' : '') + '>Pemasukan</option><option value="out"' + (txFilter.type === 'out' ? ' selected' : '') + '>Pengeluaran</option></select></label>' +
    '<button class="btn secondary small" id="export-csv" type="button">Unduh CSV</button></div>' +
    (list.length ? '<div style="overflow-x:auto"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>' +
      list.map((tx) => {
        const c = categoryById(tx.category);
        return '<tr><td>' + formatDate(tx.date) + '</td><td>' + esc(tx.desc) + '</td><td>' + (tx.type === 'in' ? '<span class="cat-pill">Pemasukan</span>' : '<span class="cat-pill">' + esc(c.name) + '</span>') + '</td>' +
          '<td class="num ' + (tx.type === 'in' ? 'amount-in' : 'amount-out') + '">' + (tx.type === 'in' ? '+' : '−') + ' ' + formatRupiah(tx.amount) + '</td>' +
          '<td class="num"><button class="btn secondary small" data-edit="' + tx.id + '" type="button">Ubah</button> <button class="btn danger small" data-del="' + tx.id + '" type="button">Hapus</button></td></tr>';
      }).join('') + '</tbody></table></div>'
      : '<p class="empty">Tidak ada transaksi yang cocok dengan filter. Ubah kata kunci atau kategori.</p>') +
    '</section>';

  document.getElementById('tx-form').addEventListener('submit', onTxSubmit);
  const cancel = document.getElementById('tx-cancel');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; renderTransactions(); });
  document.getElementById('f-q').addEventListener('input', (e) => { txFilter.q = e.target.value; renderTransactions(); keepFocus('f-q'); });
  document.getElementById('f-cat').addEventListener('change', (e) => { txFilter.cat = e.target.value; renderTransactions(); });
  document.getElementById('f-type').addEventListener('change', (e) => { txFilter.type = e.target.value; renderTransactions(); });
  document.getElementById('export-csv').addEventListener('click', exportCsv);
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => { editingId = b.getAttribute('data-edit'); renderTransactions(); window.scrollTo(0, 0); }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const tx = state.transactions.find((x) => x.id === b.getAttribute('data-del'));
    if (tx && confirm('Hapus transaksi "' + tx.desc + '" (' + formatRupiah(tx.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== tx.id);
      saveState(state); renderTransactions();
    }
  }));
}

function keepFocus(id) {
  const el = document.getElementById(id);
  if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}

function filteredTransactions() {
  const q = txFilter.q.trim().toLowerCase();
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((tx) => (!q || tx.desc.toLowerCase().includes(q)) &&
      (txFilter.cat === 'semua' || tx.category === txFilter.cat) &&
      (txFilter.type === 'semua' || tx.type === txFilter.type));
}

function onTxSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('tx-id').value;
  const rec = {
    id: id || ('t' + Date.now().toString(36)),
    date: document.getElementById('tx-date').value,
    type: document.getElementById('tx-type').value,
    desc: document.getElementById('tx-desc').value.trim(),
    amount: Math.max(0, Math.round(Number(document.getElementById('tx-amount').value) || 0)),
    category: document.getElementById('tx-type').value === 'in' ? '' : document.getElementById('tx-cat').value,
  };
  if (!rec.desc || rec.amount <= 0 || !rec.date) return;
  if (id) {
    const i = state.transactions.findIndex((x) => x.id === id);
    if (i >= 0) state.transactions[i] = rec;
    editingId = null;
  } else {
    state.transactions.push(rec);
  }
  saveState(state);
  renderTransactions();
}

function exportCsv() {
  const rows = [['Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Jumlah (Rp)']]
    .concat(filteredTransactions().map((tx) => [tx.date, tx.desc, tx.type === 'in' ? 'Pemasukan' : categoryById(tx.category).name, tx.type === 'in' ? 'Masuk' : 'Keluar', tx.amount]));
  const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'transaksi-november-2026.csv'; a.click();
  URL.revokeObjectURL(url);
}

// ---------------- Anggaran & tagihan ----------------
function renderBudgets() {
  const spent = spentByCategory(state.transactions);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const spentTotal = CATEGORIES.reduce((s, c) => s + spent[c.id], 0);
  const overCats = CATEGORIES.filter((c) => spent[c.id] > c.budget);
  const rows = CATEGORIES.map((c) => ({ name: c.name, color: c.color, budget: c.budget, spent: spent[c.id] }))
    .sort((a, b) => b.spent - a.spent);
  root.innerHTML =
    '<div class="page-head"><div><h1>Anggaran</h1><p class="lede">Batas belanja tiap kategori untuk November 2026, dibandingkan dengan yang sudah terpakai. Bar merah berarti sudah lewat anggaran.</p></div></div>' +
    '<div class="grid-3">' +
    statCard('', 'Total Anggaran', formatRupiah(budgetTotal), '10 kategori') +
    statCard('out', 'Terpakai', formatRupiah(spentTotal), Math.round((spentTotal / budgetTotal) * 100) + '% dari anggaran') +
    statCard(overCats.length ? 'out' : 'save', 'Kategori Lewat Batas', overCats.length + ' kategori', overCats.length ? overCats.map((c) => c.name).join(', ') : 'Semua kategori masih aman') +
    '</div>' +
    '<section class="card"><h2>Anggaran vs Aktual per Kategori</h2>' + budgetBars(rows) +
    '<p class="small muted">Bar abu-abu = anggaran, bar berwarna = yang sudah dibelanjakan. Angka di kanan = persen anggaran yang terpakai.</p></section>' +
    '<div class="grid-2"><section class="card"><h2>Tagihan Rutin Bulanan</h2>' +
    '<p class="muted small">Total tagihan ' + formatRupiah(state.bills.reduce((s, b) => s + b.amount, 0)) + ' · ' +
    state.bills.filter((b) => b.paid).length + ' dari ' + state.bills.length + ' sudah lunas.</p>' +
    state.bills.map((b) => '<div class="bill"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-note">Jatuh tempo tgl ' + b.due + ' · ' + esc(b.note) + '</div></div>' +
      '<div style="text-align:right"><div class="bill-amount">' + formatRupiah(b.amount) + '</div>' +
      '<button class="btn small ' + (b.paid ? 'secondary' : '') + '" data-bill="' + b.id + '" type="button">' + (b.paid ? 'Lunas ✓' : 'Tandai Lunas') + '</button></div></div>').join('') +
    '</section>' +
    '<section class="card"><h2>Sumber Pemasukan</h2><p class="muted small">Dari mana uang keluarga masuk setiap bulan.</p>' +
    INCOME_SOURCES.map((s) => '<div class="bill"><div><div class="bill-name">' + esc(s.name) + '</div></div><div class="bill-amount">' + formatRupiah(s.amount) + '</div></div>').join('') +
    '<div class="tip" style="margin-top:14px"><strong>Aturan 50/30/20:</strong> kebutuhan 50% · keinginan 30% · tabungan 20%. Bulan ini kebutuhan ' +
    Math.round((spentTotal / monthTotals().income) * 100) + '% dari pemasukan — masih dalam batas sehat.</div></section></div>';

  root.querySelectorAll('[data-bill]').forEach((b) => b.addEventListener('click', () => {
    const bill = state.bills.find((x) => x.id === b.getAttribute('data-bill'));
    if (bill) { bill.paid = !bill.paid; saveState(state); renderBudgets(); }
  }));
}

// ---------------- Target tabungan ----------------
function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  root.innerHTML =
    '<div class="page-head"><div><h1>Target Tabungan</h1><p class="lede">Tujuan keuangan keluarga: berapa yang sudah terkumpul, berapa lagi yang kurang, dan kapan targetnya.</p></div></div>' +
    '<div class="grid-3">' +
    statCard('save', 'Total Terkumpul', formatRupiah(totalSaved), Math.round((totalSaved / totalTarget) * 100) + '% dari semua target') +
    statCard('', 'Total Target', formatRupiah(totalTarget), state.goals.length + ' tujuan aktif') +
    statCard('out', 'Masih Kurang', formatRupiah(totalTarget - totalSaved), 'Untuk mencapai semua target') +
    '</div>' +
    '<section class="card"><h2>Tujuan Aktif</h2>' +
    state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="goal"><div class="goal-top"><div><div class="goal-name">' + esc(g.name) + '</div>' +
        '<div class="goal-meta">' + esc(g.note) + ' · target ' + formatDate(g.deadline) + '</div></div>' +
        '<div style="text-align:right;white-space:nowrap"><strong>' + formatRupiah(g.saved) + '</strong><br><span class="muted small">dari ' + formatRupiah(g.target) + ' · ' + pct + '%</span></div></div>' +
        '<div class="progress"><span style="width:' + pct + '%"></span></div>' +
        '<div class="toolbar" style="margin-bottom:0"><label style="flex:0 1 180px">Tambah tabungan (Rp)<input type="number" min="10000" step="10000" value="100000" data-add="' + g.id + '"></label>' +
        '<button class="btn small" data-fund="' + g.id + '" type="button">Tambah ke Target</button>' +
        '<span class="small muted">Kurang ' + formatRupiah(g.target - g.saved) + '</span></div></div>';
    }).join('') + '</section>' +
    '<section class="card"><h2>Buat Target Baru</h2><form id="goal-form"><div class="row">' +
    '<label>Nama target<input type="text" id="goal-name" required maxlength="40" placeholder="cth. Renovasi dapur"></label>' +
    '<label>Jumlah target (Rp)<input type="number" id="goal-target" required min="100000" step="50000" placeholder="cth. 5000000"></label></div>' +
    '<div class="row"><label>Tabungan awal (Rp)<input type="number" id="goal-saved" min="0" step="50000" value="0"></label>' +
    '<label>Tenggat<input type="date" id="goal-deadline" required value="2027-06-30"></label></div>' +
    '<div class="btn-row"><button class="btn" type="submit">Simpan Target</button></div></form></section>';

  root.querySelectorAll('[data-fund]').forEach((b) => b.addEventListener('click', () => {
    const g = state.goals.find((x) => x.id === b.getAttribute('data-fund'));
    const input = root.querySelector('input[data-add="' + g.id + '"]');
    const add = Math.max(0, Math.round(Number(input.value) || 0));
    if (g && add > 0) {
      g.saved = Math.min(g.target, g.saved + add);
      saveState(state); renderGoals();
    }
  }));
  document.getElementById('goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('goal-name').value.trim();
    const target = Math.round(Number(document.getElementById('goal-target').value) || 0);
    const saved = Math.max(0, Math.round(Number(document.getElementById('goal-saved').value) || 0));
    const deadline = document.getElementById('goal-deadline').value;
    if (!name || target <= 0 || !deadline) return;
    state.goals.push({ id: 'g' + Date.now().toString(36), name, target, saved: Math.min(saved, target), deadline, note: 'Target baru keluarga' });
    saveState(state); renderGoals();
  });
}

// ---------------- Laporan ----------------
function renderReport() {
  const t = totalsFor(state.transactions);
  const spent = spentByCategory(state.transactions);
  const top = [...CATEGORIES].map((c) => ({ ...c, spent: spent[c.id] })).sort((a, b) => b.spent - a.spent);
  const biggest = top[0];
  const saveRate = Math.round((t.remaining / t.income) * 100);
  const over = CATEGORIES.filter((c) => spent[c.id] > c.budget);
  const months = MONTHLY_HISTORY.map((m) => m.month === 'Nov 2026' ? { ...m, income: t.income, expense: t.expense } : m);
  const avgExpense = Math.round(months.reduce((s, m) => s + m.expense, 0) / months.length);
  root.innerHTML =
    '<div class="page-head"><div><h1>Laporan Bulanan</h1><p class="lede">Tren 6 bulan terakhir, kategori terbesar, dan apa yang bisa diperbaiki bulan depan.</p></div></div>' +
    '<section class="card"><h2>Tren Pemasukan vs Pengeluaran — Jun–Nov 2026</h2>' + trendBars(months) +
    '<div class="legend"><span><i style="background:#2e7d5b"></i>Pemasukan</span><span><i style="background:#c2703d"></i>Pengeluaran</span></div>' +
    '<p class="small muted">Rata-rata pengeluaran 6 bulan: ' + formatRupiah(avgExpense) + ' per bulan. November 2026 adalah bulan paling hemat sejauh ini.</p></section>' +
    '<div class="grid-2"><section class="card"><h2>5 Kategori Terbesar</h2><table><thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th></tr></thead><tbody>' +
    top.slice(0, 5).map((c) => '<tr><td>' + esc(c.name) + '</td><td class="num">' + formatRupiah(c.spent) + '</td><td class="num">' + formatRupiah(c.budget) + '</td></tr>').join('') +
    '</tbody></table></section>' +
    '<section class="card"><h2>Yang Perlu Diperhatikan</h2>' +
    '<div class="insight">🏆 <strong>Kategori terbesar:</strong> ' + esc(biggest.name) + ' — ' + formatRupiah(biggest.spent) + ' (' + Math.round((biggest.spent / t.expense) * 100) + '% dari semua pengeluaran).</div>' +
    '<div class="insight">💰 <strong>Tingkat tabungan:</strong> ' + saveRate + '% dari pemasukan (' + formatRupiah(t.remaining) + '). Target sehat: 20%.</div>' +
    (over.length
      ? '<div class="insight">⚠️ <strong>Lewat anggaran:</strong> ' + over.map((c) => esc(c.name) + ' (' + formatRupiah(spent[c.id] - c.budget) + ' lebih)').join(', ') + '. Pertimbangkan menaikkan anggarannya atau menekan belanjanya bulan depan.</div>'
      : '<div class="insight">✅ <strong>Semua kategori</strong> masih dalam anggaran bulan ini.</div>') +
    '<div class="insight">📉 <strong>Tren:</strong> pengeluaran November turun ' + formatRupiah(MONTHLY_HISTORY[4].expense - t.expense) + ' dibanding Oktober, sementara pemasukan naik ' + formatRupiah(t.income - MONTHLY_HISTORY[4].income) + '.</div>' +
    '<div class="insight">🎯 <strong>Target terdekat:</strong> Liburan Keluarga sudah 41% — tambah ' + formatRupiah(6000000 - 2450000) + ' lagi sebelum 20 Desember 2026.</div>' +
    '</section></div>' +
    '<section class="card"><h2>Ringkasan November 2026</h2><p>Pemasukan keluarga ' + formatRupiah(t.income) + ' dari ' + INCOME_SOURCES.length + ' sumber (gaji Budi ' + formatRupiah(9500000) + ', gaji Sari ' + formatRupiah(4200000) + ', freelance ' + formatRupiah(1800000) + ', jualan online ' + formatRupiah(650000) + '). Pengeluaran ' + formatRupiah(t.expense) + ' dari ' + state.transactions.filter((x) => x.type === 'out').length + ' transaksi, menyisakan ' + formatRupiah(t.remaining) + ' yang masuk ke tabungan. Tagihan rutin ' + state.bills.filter((b) => b.paid).length + ' dari ' + state.bills.length + ' sudah lunas; tersisa Iuran RT &amp; sampah ' + formatRupiah(75000) + ' jatuh tempo 28 November.</p>' +
    '<div class="btn-row"><button class="btn secondary" id="reset-data" type="button">Kembalikan Data Awal</button></div></section>';

  document.getElementById('reset-data').addEventListener('click', () => {
    if (confirm('Kembalikan semua data ke data awal November 2026? Perubahan Anda akan hilang.')) {
      state = resetState();
      renderReport();
    }
  });
}

monthLabel.textContent = 'November 2026 · ' + HOUSEHOLD.city;

// Hamburger menu (ponsel): tombol Menu membuka/menutup daftar nav.
// Menu tertutup otomatis setelah pengguna memilih halaman.
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

window.addEventListener('hashchange', route);
route();
