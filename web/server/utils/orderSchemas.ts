import { z } from 'zod'

const phone = z.string().transform(cleanPhone).pipe(z.string().regex(PHONE_RE, 'Cần 10 chữ số, bắt đầu bằng 0.'))
export const SLOTS = ['Sáng 8:00 – 12:00', 'Chiều 13:00 – 17:00'] as const

export const InstallInput = z.object({
  ids: z.array(z.number().int().positive()).min(1).max(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.enum(SLOTS),
})

export const OrderInput = z.object({
  items: z.array(z.object({ id: z.number().int().positive(), qty: z.number().int().min(1).max(99) })).min(1).max(50),
  name: z.string().trim().min(2).max(100),
  phone,
  email: z.union([z.literal(''), z.email().max(200)]).optional(),
  area: z.enum(['hcm1', 'hcm2', 'tinh']),
  address: z.string().trim().min(6).max(300),
  note: z.string().trim().max(500).optional(),
  pay: z.enum(['cod', 'bank']),
  invoice: z.object({
    company: z.string().trim().min(3).max(200),
    tax: z.string().transform(s => s.replace(/[\s-]/g, '')).pipe(z.string().regex(TAX_RE, 'Mã số thuế gồm 10 hoặc 13 chữ số.')),
  }).nullable().optional(),
  install: InstallInput.nullable().optional(),
  consent: z.literal(true),
})

export const PhoneInput = z.object({ phone })
export const LaterInstallInput = InstallInput.extend({ phone, address: z.string().trim().min(6).max(300) })

export const LeadInput = z.object({
  kind: z.enum(['quote', 'callback']),
  name: z.string().trim().max(100).optional(),
  phone,
  who: z.string().trim().max(100).optional(),
  note: z.string().trim().max(1000).optional(),
  productCode: z.string().trim().max(60).optional(),
  callWhen: z.string().trim().max(60).optional(),
  consent: z.boolean().optional(),
}).refine(l => l.kind !== 'quote' || l.consent === true, { message: 'Cần đồng ý để Techhomes gọi lại', path: ['consent'] })

export const ComplaintInput = z.object({
  orderId: z.string().trim().max(20).optional(),
  type: z.enum(['Đổi trả, hoàn tiền', 'Bảo hành', 'Giao hàng', 'Thanh toán, trả góp', 'Dữ liệu cá nhân', 'Khác']),
  name: z.string().trim().min(2).max(100),
  phone,
  content: z.string().trim().min(20).max(3000),
  consent: z.literal(true),
})
