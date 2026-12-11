// Quy tắc tiền và phí dùng chung cho trình duyệt và server (server tính lại giá khi đặt hàng).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addWorkdays, cleanPhone, discountPct, installFee, isRedirectablePath, minMonthly, norm, ORDER_NEXT, PHONE_RE } from '../shared/utils/shop.ts'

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

test('link cũ: đuôi trang chuyển hướng được, file tĩnh thì không', () => {
  assert.ok(isRedirectablePath('/bep-tu-hafele'))
  assert.ok(isRedirectablePath('/bep-tu/hafele.HTML'))
  assert.ok(isRedirectablePath('/index.php'))
  assert.ok(!isRedirectablePath('/logo.png'))
  assert.ok(!isRedirectablePath('/_nuxt/app.js'))
})

test('luồng trạng thái đơn: đơn đã giao/huỷ không quay lại được', () => {
  assert.deepEqual(ORDER_NEXT.done, undefined)
  assert.deepEqual(ORDER_NEXT.cancel, undefined)
  assert.ok(!ORDER_NEXT.shipping!.includes('cancel'), 'đang giao thì không huỷ ngang')
  assert.ok(ORDER_NEXT['bank-wait']!.includes('paid'))
})
