// DanaRumah — charts.js
// Semua grafik digambar sendiri dengan SVG murni, tanpa library eksternal.
// Tiga jenis: donut (porsi pengeluaran per kategori), bar horizontal
// (anggaran vs aktual), dan bar vertikal berkelompok (tren 6 bulan).

function svgOpen(w, h, label) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + label + '">';
}

// Donut: slices = [{label, value, color}]. Lubang tengah menampilkan total.
export function donutChart(slices, totalLabel, totalValue) {
  const size = 220, cx = 110, cy = 110, r = 84, inner = 58;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    paths += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + s.color + '"><title>' + s.label + ': ' + s.value.toLocaleString('id-ID') + '</title></path>';
  }
  return svgOpen(size, size, 'Donut pengeluaran per kategori') + paths +
    '<text x="110" y="104" text-anchor="middle" font-size="13" fill="#5b6470">' + totalLabel + '</text>' +
    '<text x="110" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2a33">' + totalValue + '</text></svg>';
}

// Bar horizontal anggaran vs aktual per kategori.
export function budgetBars(rows) {
  // rows = [{name, color, budget, spent}]
  // Lebar bar relatif terhadap anggaran tiap baris sendiri: track anggaran
  // selalu penuh selebar track, bar terpakai = spent/budget dari track
  // (100% = penuh selebar track, >100% dipotong di ujung track, merah).
  const rowH = 46, labelW = 150, barW = 560, pad = 12;
  const w = labelW + barW + pad, h = rows.length * rowH + 8;
  let out = svgOpen(w, h, 'Bar anggaran vs aktual per kategori');
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const budgetW = barW;
    const spentW = r.budget > 0
      ? Math.min(barW, Math.max(2, (r.spent / r.budget) * barW))
      : Math.max(2, barW);
    const over = r.spent > r.budget;
    out += '<text x="0" y="' + (y + 15) + '" font-size="13" fill="#1f2a33">' + esc(r.name) + '</text>';
    out += '<text x="0" y="' + (y + 31) + '" font-size="12" fill="#4B5563">' +
      (r.spent / 1000000).toFixed(2).replace('.', ',') + ' jt / ' +
      (r.budget / 1000000).toFixed(2).replace('.', ',') + ' jt</text>';
    out += '<rect x="' + labelW + '" y="' + (y + 2) + '" width="' + budgetW.toFixed(1) + '" height="10" rx="5" fill="#dfe6dd"/>';
    out += '<rect x="' + labelW + '" y="' + (y + 16) + '" width="' + spentW.toFixed(1) + '" height="10" rx="5" fill="' + (over ? '#b3402e' : r.color) + '"/>';
    const pct = Math.round((r.spent / r.budget) * 100);
    out += '<text x="' + (labelW + barW - 4) + '" y="' + (y + 25) + '" text-anchor="end" font-size="11" font-weight="700" fill="' + (over ? '#b3402e' : '#2e7d5b') + '">' + pct + '%</text>';
  });
  return out + '</svg>';
}

// Bar vertikal berkelompok: pemasukan vs pengeluaran 6 bulan.
export function trendBars(months) {
  // months = [{month, income, expense}]
  const max = Math.max(1, ...months.map((m) => Math.max(m.income, m.expense)));
  const w = 720, h = 260, base = 220, top = 16, gap = 18;
  const groupW = (w - gap * (months.length + 1)) / months.length;
  const barW = Math.floor((groupW - 10) / 2);
  let out = svgOpen(w, h, 'Tren pemasukan vs pengeluaran 6 bulan');
  for (let g = 0; g <= 4; g++) {
    const val = (max / 4) * g;
    const y = base - ((base - top) * g) / 4;
    out += '<line x1="0" y1="' + y.toFixed(1) + '" x2="' + w + '" y2="' + y.toFixed(1) + '" stroke="#e6ebe4" stroke-width="1"/>';
    out += '<text x="0" y="' + (y - 4).toFixed(1) + '" font-size="10" fill="#7a8794">' + (val / 1000000).toFixed(0) + ' jt</text>';
  }
  months.forEach((m, i) => {
    const x = gap + i * (groupW + gap);
    const hi = ((base - top) * m.income) / max;
    const he = ((base - top) * m.expense) / max;
    out += '<rect x="' + x.toFixed(1) + '" y="' + (base - hi).toFixed(1) + '" width="' + barW + '" height="' + hi.toFixed(1) + '" rx="3" fill="#2e7d5b"><title>' + m.month + ' pemasukan ' + m.income.toLocaleString('id-ID') + '</title></rect>';
    out += '<rect x="' + (x + barW + 6).toFixed(1) + '" y="' + (base - he).toFixed(1) + '" width="' + barW + '" height="' + he.toFixed(1) + '" rx="3" fill="#c2703d"><title>' + m.month + ' pengeluaran ' + m.expense.toLocaleString('id-ID') + '</title></rect>';
    out += '<text x="' + (x + groupW / 2).toFixed(1) + '" y="' + (base + 18) + '" text-anchor="middle" font-size="11" fill="#5b6470">' + m.month + '</text>';
  });
  out += '<line x1="0" y1="' + base + '" x2="' + w + '" y2="' + base + '" stroke="#b9c4bd" stroke-width="1"/>';
  return out + '</svg>';
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
