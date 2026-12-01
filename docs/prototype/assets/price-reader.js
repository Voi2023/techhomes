/* Đọc bảng giá nhà cung cấp (docs/data/price) → một bảng tra giá theo mã.
   Dùng ở admin-prices.html (trình duyệt, SheetJS từ CDN) và chạy kiểm tra bằng Node: node assets/price-reader.test.js <thư mục giá>
   Nhận 3 loại file Excel do ứng dụng PRICE_LIST (Nhập & Duyệt) sinh ra, nhận diện theo tên sheet:
     · "DỮ LIỆU GIÁ"            → Bảng giá tổng hợp: nguồn chính, mỗi dòng một giá, cột "Trạng thái" = Đang áp dụng / Bản cũ
     · "THÔNG TIN" + "DỮ LIỆU"  → Bản chờ duyệt (*_DUYET_*.xlsx): chỉ lấy dòng "Duyệt", dòng "Sửa" dùng giá trong cột "Giá sửa"
     · "Đang dùng"              → BANG_GIA_DANG_DUNG: tóm tắt hãng / file đang áp dụng (chỉ để đối chiếu số mã)
   File khác (Excel gốc của hãng, PDF) chưa chuẩn hoá → liệt kê, không đọc giá: phải qua bước Nhập & Duyệt (AI đọc + người duyệt).
   Giá chọn cho mỗi mã: dòng "Đang áp dụng" của bảng tổng hợp; mã chưa có ở đó thì lấy bản duyệt có hiệu lực mới nhất. */
(function (root) {
  const normCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const normText = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const num = v => {
    if (v === '' || v == null) return null;
    if (typeof v === 'number') return v;
    const n = Number(String(v).replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };
  const pctv = v => { const n = num(v); return n == null ? null : n > 1 ? n / 100 : n; };   // 0.08 hoặc 8 → 0.08
  const date = v => {
    if (v instanceof Date) return v.getTime();
    if (typeof v === 'number') return Date.UTC(1899, 11, 30) + Math.round(v * 864e5);    // số ngày kiểu Excel
    const s = String(v ?? '').trim(); let m;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return new Date(+m[1], m[2] - 1, +m[3]).getTime();
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return new Date(+m[3], m[2] - 1, +m[1]).getTime();
    return null;
  };

  /* Bù giá hãng không ghi: NY ↔ có/chưa VAT, ĐL từ %CK. Ghi lại giá nào là tính ra. */
  function fill(r) {
    const vat = r.vat ?? 0.08, calc = [];
    const r0 = n => Math.round(n);
    if (r.nyCo == null && r.nyChua != null) { r.nyCo = r0(r.nyChua * (1 + vat)); calc.push('NY có VAT'); }
    if (r.nyChua == null && r.nyCo != null) { r.nyChua = r0(r.nyCo / (1 + vat)); calc.push('NY chưa VAT'); }
    if (r.dlChua == null && r.ck != null && r.nyChua != null) { r.dlChua = r0(r.nyChua * (1 - r.ck)); calc.push('ĐL chưa VAT'); }
    if (r.dlCo == null && r.dlChua != null) { r.dlCo = r0(r.dlChua * (1 + vat)); calc.push('ĐL có VAT'); }
    if (r.dlChua == null && r.dlCo != null) { r.dlChua = r0(r.dlCo / (1 + vat)); calc.push('ĐL chưa VAT'); }
    if (r.ck == null && r.dlChua != null && r.nyChua) r.ck = Math.round((1 - r.dlChua / r.nyChua) * 1000) / 1000;
    if (!r.calc && calc.length) r.calc = calc.join(', ');
    return r;
  }

  /* Đọc 1 workbook (đã parse bằng XLSX.read với cellDates:true) */
  function readWorkbook(XLSX, wb, file) {
    const has = n => wb.SheetNames.includes(n);
    const rowsOf = n => XLSX.utils.sheet_to_json(wb.Sheets[n], { defval: '' });

    if (has('DỮ LIỆU GIÁ')) {
      const srcMap = {};
      if (has('CẤU HÌNH NGUỒN')) XLSX.utils.sheet_to_json(wb.Sheets['CẤU HÌNH NGUỒN'], { header: 1, defval: '' }).slice(2).forEach(r => { if (r[0]) srcMap[r[0]] = { hang: r[1], ten: r[2], giaLa: r[4], chinhSach: r[8] }; });
      const rows = rowsOf('DỮ LIỆU GIÁ').filter(x => x['Mã hàng'] !== '').map(x => fill({
        hang: x['Hãng'], nganh: x['Ngành hàng'], dong: x['Dòng / nhóm SP'], ma: String(x['Mã hàng']), key: normCode(x['Mã tra cứu'] || x['Mã hàng']),
        maPhu: x['Mã phụ'], ten: x['Tên sản phẩm'], quyCach: x['Quy cách / KT'], mau: x['Màu'], dvt: x['ĐVT'],
        nyChua: num(x['Giá NY chưa VAT']), vat: pctv(x['VAT']), nyCo: num(x['GIÁ NIÊM YẾT CÓ VAT']), dlChua: num(x['Giá ĐL chưa VAT']), dlCo: num(x['Giá ĐL có VAT']), ck: pctv(x['% CK đại lý']),
        ghiChu: x['Ghi chú / điều kiện'], hieuLuc: date(x['Hiệu lực từ']), nguon: x['Mã nguồn'], phienBan: x['Phiên bản'],
        danhDau: x['Đánh dấu tay'], trangThai: x['Trạng thái'] || 'Đang áp dụng', apDungDen: date(x['Áp dụng đến']),
        fileGoc: x['File gốc'], viTri: x['Vị trí trong file'], nguoiDuyet: x['Người duyệt'], calc: x['Giá tính ra'] || '',
        loai: 'tong', file,
      }));
      return { file, kind: 'tong', label: 'Bảng giá tổng hợp', rows, srcMap };
    }

    if (has('THÔNG TIN') && has('DỮ LIỆU')) {
      const info = Object.fromEntries(XLSX.utils.sheet_to_json(wb.Sheets['THÔNG TIN'], { header: 1 }).filter(r => r[0]).map(r => [r[0], r[1]]));
      const nguon = String(info['Mã nguồn'] || '');
      const hieuLuc = date(info['Hiệu lực từ']);
      const skip = { 'Lỗi': 0, 'Chưa duyệt': 0 };
      const rows = [];
      for (const x of rowsOf('DỮ LIỆU')) {
        const kq = String(x['Kết quả duyệt'] || '').trim();
        if (kq !== 'Duyệt' && kq !== 'Sửa') { skip[kq === 'Lỗi' ? 'Lỗi' : 'Chưa duyệt']++; continue; }
        let fix = {};
        if (kq === 'Sửa' && x['Giá sửa']) { try { fix = JSON.parse(x['Giá sửa']); } catch (e) { fix = {}; } }
        const pick = (k, col) => num(fix[k] !== undefined && fix[k] !== '' ? fix[k] : x[col]);
        const ma = String(fix.ma || x['Mã hàng']);
        rows.push(fill({
          hang: null, nganh: x['Ngành hàng'], dong: x['Dòng / nhóm SP'], ma, key: normCode(ma),
          maPhu: x['Mã phụ'], ten: x['Tên sản phẩm'], quyCach: x['Quy cách / KT'], mau: x['Màu'], dvt: x['ĐVT'],
          nyChua: pick('nyChua', 'Giá NY chưa VAT'), vat: pctv(x['VAT']), nyCo: pick('nyCo', 'Giá NY có VAT'),
          dlChua: pick('dlChua', 'Giá ĐL chưa VAT'), dlCo: pick('dlCo', 'Giá ĐL có VAT'), ck: pctv(x['% CK']),
          ghiChu: x['Ghi chú'], hieuLuc, nguon, phienBan: file.replace(/\.(xlsx|xls)$/i, ''), danhDau: '', trangThai: 'Bản duyệt',
          fileGoc: info['File gốc (TEMP)'] || '', viTri: x['Vị trí trong file'] || (x['Trang'] ? 'trang ' + x['Trang'] : ''),
          nguoiDuyet: x['Người duyệt'], calc: '', loai: 'duyet', file,
        }));
      }
      return { file, kind: 'duyet', label: 'Bản duyệt · ' + nguon, nguon, hieuLuc, note: info['Ghi chú'] || '', cachDoc: info['Cách đọc'] || '', rows, skip };
    }

    if (has('Đang dùng')) {
      const a = XLSX.utils.sheet_to_json(wb.Sheets['Đang dùng'], { header: 1, defval: '' });
      const hdr = a.findIndex(r => r[0] === 'STT hãng');
      const list = a.slice(hdr + 1).filter(r => r[1]).map(r => ({ hang: r[1], fileGoc: r[2], hieuLuc: date(r[3]), soMa: num(r[4]), nguon: r[5], link: r[6] }));
      return { file, kind: 'dangdung', label: 'Bảng giá đang dùng (tóm tắt)', title: a[0][0], summary: a[1][0], list, rows: [] };
    }

    return { file, kind: 'goc', label: 'File gốc của hãng, chưa chuẩn hoá', rows: [] };
  }

  /* Gộp các file đã đọc → chỉ mục theo hãng + mã */
  function buildIndex(books) {
    const srcMap = Object.assign({}, ...books.filter(b => b.srcMap).map(b => b.srcMap));
    const hangOf = nguon => srcMap[nguon]?.hang || String(nguon).split('-')[0];
    const all = [];
    for (const b of books) for (const r of b.rows) { if (!r.hang) r.hang = hangOf(r.nguon); if (r.key) all.push(r); }
    const groups = new Map();
    for (const r of all) { const k = r.hang + '|' + r.key; (groups.get(k) || groups.set(k, []).get(k)).push(r); }
    const rank = r => r.loai === 'tong' && r.trangThai === 'Đang áp dụng' && !/ngừng/i.test(r.danhDau) ? 2 : r.loai === 'duyet' ? 1 : 0;
    const items = [];
    for (const [k, rs] of groups) {
      rs.sort((a, b) => rank(b) - rank(a) || (b.hieuLuc || 0) - (a.hieuLuc || 0));
      const cur = rs[0];
      if (rank(cur) === 0) continue;   // chỉ còn bản cũ / ngừng KD → không có giá đang dùng
      items.push({ ...cur, k, history: rs, search: normText([cur.hang, cur.ma, cur.ten, cur.nganh, cur.dong, cur.maPhu].join(' ')) });
    }
    const byCode = new Map();
    for (const it of items) (byCode.get(it.key) || byCode.set(it.key, []).get(it.key)).push(it);
    return { items, byCode, srcMap, hangs: [...new Set(items.map(i => i.hang))].sort() };
  }

  /* Tra 1 mã (bất kỳ hãng). Trả về danh sách vì cùng mã có thể có ở 2 hãng. */
  const lookup = (idx, code) => idx.byCode.get(normCode(code)) || [];

  const api = { normCode, normText, num, date, fill, readWorkbook, buildIndex, lookup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PriceReader = api;
})(this);
