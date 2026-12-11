// Đọc file Excel sản phẩm: nhận cột, đọc ô, đối chiếu với sản phẩm đang có.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapHeaders, parseSheetRow, planImport, slugify, type SheetRow } from '../shared/utils/productSheet.ts'

const cats = [{ slug: 'thiet-bi-bep', name: 'Thiết bị bếp' }]
const base: SheetRow & { id: number } = {
  id: 7, code: '533.09.989', name: 'Bếp từ Häfele', brand: 'Häfele', category: 'thiet-bi-bep', type: 'Bếp từ', model: '',
  price: 20_000_000, oldPrice: 26_390_000, slug: 'bep-tu-hafele', visible: true, isNew: false, images: [], specs: [],
}

test('nhận tiêu đề có/không dấu, bỏ cột lạ, cột trùng lấy cột đầu', () => {
  const m = mapHeaders(['Mã hàng', 'GHI CHÚ', 'ten san pham', ' Giá  bán ', 'Mã', null])
  assert.deepEqual([...m], [[0, 'code'], [2, 'name'], [3, 'price']])
})

test('đọc ô: tiền có dấu chấm, Có/Không, "-" xoá, thông số theo dòng', () => {
  const { data, errors } = parseSheetRow({ code: 53309989, price: '26.390.000 ₫', oldPrice: '-', visible: 'Không', isNew: true, specs: 'Công suất: 7.200 W\nKích thước: 59 x 52 cm', images: 'https://a.vn/1.jpg /img/2.webp' })
  assert.deepEqual(errors, [])
  assert.deepEqual(data, { code: '53309989', price: 26_390_000, oldPrice: null, visible: false, isNew: true,
    specs: [['Công suất', '7.200 W'], ['Kích thước', '59 x 52 cm']], images: ['https://a.vn/1.jpg', '/img/2.webp'] })
})

test('đọc ô: báo lỗi giá chữ, ảnh javascript:, thông số thiếu dấu hai chấm', () => {
  const { errors } = parseSheetRow({ code: 'A1', price: 'liên hệ', images: 'javascript:alert(1)', specs: 'không có nhãn', visible: 'hmm' })
  assert.deepEqual(errors.map(e => e.col), ['price', 'visible', 'images', 'specs'])
})

test('mã có rồi (khác dấu chấm) → chỉ sửa ô khác giá trị hiện tại; ô trống giữ nguyên', () => {
  const p = planImport([{ line: 2, cells: { code: '53309989', price: 21_000_000, name: '' } }], cats, [base])
  assert.equal(p.creates.length, 0)
  assert.deepEqual(p.updates[0]?.set, { price: 21_000_000 })
  assert.deepEqual(p.updates[0]?.before, { price: 20_000_000 })
  assert.equal(p.updates[0]?.code, '533.09.989', 'giữ mã gốc')
  assert.deepEqual(p.fields, { price: 1 })
})

test('không đổi gì → đếm "giống", giá cũ ≤ giá bán → lỗi', () => {
  const p = planImport([{ line: 2, cells: { code: '533.09.989', price: 20_000_000 } }, { line: 3, cells: { code: '533.09.989' } }], cats, [base])
  assert.equal(p.same, 1)
  assert.match(p.errors[0]!.msg, /Trùng mã với dòng 2/)
  const q = planImport([{ line: 2, cells: { code: '533.09.989', price: 30_000_000 } }], cats, [base])
  assert.equal(q.errors[0]?.col, 'Giá cũ')
})

test('mã mới: cần đủ cột, danh mục theo tên, đường dẫn trùng thì thêm mã, mặc định ẩn', () => {
  const full = { name: 'Bếp từ Häfele', brand: 'Häfele', category: 'thiết bị bếp', type: 'Bếp từ', price: 9_000_000 }
  const p = planImport([
    { line: 2, cells: { code: 'HC-1', ...full } },
    { line: 3, cells: { code: 'HC-2', name: 'Thiếu cột' } },
    { line: 4, cells: { code: 'HC-3', ...full, category: 'Không có' } },
  ], cats, [base])
  assert.equal(p.creates.length, 1)
  assert.equal(p.creates[0]!.slug, 'bep-tu-hafele-hc1')
  assert.equal(p.creates[0]!.category, 'thiet-bi-bep')
  assert.equal(p.creates[0]!.visible, false)
  assert.deepEqual(p.errors.map(e => e.line), [3, 4])
  assert.match(p.errors[0]!.msg, /Thương hiệu, Danh mục, Loại hàng, Giá bán/)
})

test('slugify bỏ dấu', () => assert.equal(slugify('Bếp từ Häfele HC-I773D'), 'bep-tu-hafele-hc-i773d'))
