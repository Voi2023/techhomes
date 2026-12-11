// Quy tắc tiền và phí dùng chung cho trình duyệt và server (server tính lại giá khi đặt hàng).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addWorkdays, cleanPhone, discountPct, installFee, minMonthly, norm, PHONE_RE } from '../shared/utils/shop.ts'

test('phí lắp đặt theo loại hàng', () => {
  assert.equal(installFee({ type: 'Bếp từ', category: 'thiet-bi-bep' }), 300_000)
  assert.equal(installFee({ type: 'Máy hút mùi', category: 'thiet-bi-bep' }), 400_000)
  assert.equal(installFee({ type: 'Lò nướng & vi sóng', category: 'thiet-bi-bep' }), 350_000)
  assert.equal(installFee({ type: 'Ray trượt', category: 'phu-kien-tu-bep' }), 150_000)
  assert.equal(installFee({ type: 'Tủ lạnh & tủ rượu', category: 'thiet-bi-bep' }), 0)
})

test('trả góp tối thiểu làm tròn lên nghìn, giảm giá làm tròn %', () => {
  assert.equal(minMonthly(12_000_001), 1_001_000)
  assert.equal(discountPct({ price: 7_000_000, oldPrice: 10_000_000 }), 30)
  assert.equal(discountPct({ price: 7_000_000, oldPrice: null as unknown as number }), 0)
})

test('tìm kiếm bỏ dấu và dấu chấm trong mã', () => {
  assert.equal(norm('538.01.111'), '53801111')
  assert.equal(norm('Bếp từ Đức'), 'beptuduc')
})

test('số điện thoại chấp nhận dấu cách, dấu chấm', () => {
  assert.ok(PHONE_RE.test(cleanPhone('0988 128.302')))
  assert.ok(!PHONE_RE.test(cleanPhone('988128302')))
})

test('ngày làm việc bỏ Thứ 7, Chủ nhật', () => {
  const fri = new Date(2026, 11, 11) // Thứ 6
  assert.equal(addWorkdays(fri, 1).getDate(), 14) // Thứ 2
  assert.equal(addWorkdays(fri, 3).getDate(), 16)
})
