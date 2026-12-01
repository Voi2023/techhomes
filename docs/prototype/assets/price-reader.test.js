/* Kiểm tra price-reader.js. Cần SheetJS cho Node:
     npm i --no-save xlsx@0.18.5 && node docs/prototype/assets/price-reader.test.js [thư mục docs/data/price]
   Không có thư mục: chỉ chạy dữ liệu giả lập. Có thư mục: đọc thêm file thật và in tóm tắt. */
const assert = require('assert');
const XLSX = require(process.env.XLSX_PATH || 'xlsx');
const PR = require('./price-reader.js');

const sheet = rows => XLSX.utils.json_to_sheet(rows);
const book = sheets => { const wb = XLSX.utils.book_new(); for (const [n, s] of Object.entries(sheets)) XLSX.utils.book_append_sheet(wb, s, n); return XLSX.read(XLSX.write(wb, { type: 'buffer' }), { cellDates: true }); };

const tong = book({
  'DỮ LIỆU GIÁ': sheet([
    { 'Hãng': 'HAFELE', 'Mã hàng': '533.09.989', 'Mã tra cứu': '53309989', 'Tên sản phẩm': 'Bếp từ', 'Giá NY chưa VAT': 20000000, 'VAT': 0.08, 'GIÁ NIÊM YẾT CÓ VAT': 21600000, 'Mã nguồn': 'HAFELE', 'Trạng thái': 'Bản cũ', 'Hiệu lực từ': '2026-05-01' },
    { 'Hãng': 'HAFELE', 'Mã hàng': '533.09.989', 'Mã tra cứu': '53309989', 'Tên sản phẩm': 'Bếp từ', 'Giá NY chưa VAT': 24435185, 'VAT': 0.08, 'GIÁ NIÊM YẾT CÓ VAT': 26390000, 'Mã nguồn': 'HAFELE', 'Trạng thái': 'Đang áp dụng', 'Hiệu lực từ': '2026-11-01' },
    { 'Hãng': 'MALLOCA', 'Mã hàng': 'MI7502ES', 'Mã tra cứu': 'MI7502ES', 'Tên sản phẩm': 'Bếp từ 2 vùng', 'Giá NY chưa VAT': 20370370, 'VAT': 0.08, 'GIÁ NIÊM YẾT CÓ VAT': '', 'Mã nguồn': 'MALLOCA-CAT', 'Trạng thái': 'Đang áp dụng' },
  ]),
  'CẤU HÌNH NGUỒN': XLSX.utils.aoa_to_sheet([['tiêu đề'], ['Mã nguồn', 'Hãng'], ['GRANDX-PK', 'GRANDX'], ['HAFELE', 'HAFELE']]),
});
const duyet = book({
  'THÔNG TIN': XLSX.utils.aoa_to_sheet([['Mã nguồn', 'GRANDX-PK'], ['Hiệu lực từ', '2026-11-01']]),
  'DỮ LIỆU': sheet([
    { 'Mã hàng': 'GX-1', 'Tên sản phẩm': 'Vòi', 'Giá NY có VAT': 1080000, 'VAT': 0.08, '% CK': 0.6, 'Kết quả duyệt': 'Duyệt' },
    { 'Mã hàng': 'GX-2', 'Tên sản phẩm': 'Chậu', 'Giá NY có VAT': 999, 'VAT': 0.08, 'Kết quả duyệt': 'Sửa', 'Giá sửa': '{"ma":"GX-2B","nyCo":2160000,"nyChua":""}' },
    { 'Mã hàng': 'GX-3', 'Tên sản phẩm': 'Lỗi đọc', 'Giá NY có VAT': 5, 'Kết quả duyệt': 'Lỗi' },
    { 'Mã hàng': '533.09.989', 'Tên sản phẩm': 'Trùng mã khác hãng', 'Giá NY có VAT': 1, 'Kết quả duyệt': 'Duyệt' },
  ]),
});

const bT = PR.readWorkbook(XLSX, tong, 'tong.xlsx'), bD = PR.readWorkbook(XLSX, duyet, 'GRANDX_DUYET.xlsx');
assert.strictEqual(bT.kind, 'tong'); assert.strictEqual(bD.kind, 'duyet');
assert.deepStrictEqual(bD.skip, { 'Lỗi': 1, 'Chưa duyệt': 0 }, 'dòng Lỗi không lên bảng giá');
assert.strictEqual(PR.readWorkbook(XLSX, book({ Sheet1: sheet([{ a: 1 }]) }), 'x.xlsx').kind, 'goc', 'file lạ = file gốc chưa chuẩn hoá');

const idx = PR.buildIndex([bT, bD]);
const hf = PR.lookup(idx, '533.09.989');
assert.strictEqual(hf.length, 2, 'cùng mã ở 2 hãng → 2 kết quả');
const h = hf.find(x => x.hang === 'HAFELE');
assert.strictEqual(h.nyCo, 26390000, 'lấy dòng Đang áp dụng, không lấy Bản cũ');
assert.strictEqual(h.history.length, 2, 'giữ lịch sử giá');
assert.strictEqual(PR.lookup(idx, '53309989')[0].key, '53309989', 'mã có/không dấu chấm như nhau');
assert.strictEqual(PR.lookup(idx, 'MI7502ES')[0].nyCo, 22000000, 'tự tính NY có VAT');
const g1 = PR.lookup(idx, 'GX-1')[0];
assert.strictEqual(g1.hang, 'GRANDX', 'hãng lấy từ CẤU HÌNH NGUỒN');
assert.strictEqual(g1.nyChua, 1000000); assert.strictEqual(g1.dlChua, 400000, 'ĐL từ %CK');
assert.strictEqual(PR.lookup(idx, 'GX-2B')[0].nyCo, 2160000, 'dòng Sửa dùng Giá sửa');
assert.strictEqual(PR.lookup(idx, 'GX-3').length, 0);
console.log('price-reader: dữ liệu giả lập OK');

const dir = process.argv[2];
if (dir) {
  const fs = require('fs'), path = require('path');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(dir).filter(f => /\.xlsx?$/i.test(f));
  const books = files.map(f => PR.readWorkbook(XLSX, XLSX.readFile(f, { cellDates: true }), path.basename(f)));
  const real = PR.buildIndex(books);
  const kinds = books.reduce((m, b) => (m[b.kind] = (m[b.kind] || 0) + 1, m), {});
  console.log(`file Excel: ${files.length}`, kinds, `· mã có giá: ${real.items.length} · hãng: ${real.hangs.length}`);
  for (const c of ['533.09.989', '538.01.111', '912.20.697', 'MI7502ES']) console.log(' ', c, '→', PR.lookup(real, c).map(r => `${r.hang} ${r.nyCo?.toLocaleString('vi-VN')}đ (${r.loai})`).join('; ') || 'không có');
}
