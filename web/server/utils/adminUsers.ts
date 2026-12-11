import { z } from 'zod'

export interface AdminUserRow {
  id: number; email: string; name: string; role: Role; stores: number[]; has2fa: boolean
  lastLoginAt: string | null; disabledAt: string | null; disabledNote: string | null; locked: boolean; createdAt: string
}

const roleEnum = z.enum(Object.keys(ROLES) as [Role, ...Role[]])
const stores = z.array(z.number().int().min(0).max(SHOWROOMS.length - 1)).min(1, 'Chọn ít nhất một nơi làm việc').max(SHOWROOMS.length)

export const UserCreate = z.object({
  email: z.string().trim().toLowerCase().email('Email chưa đúng').max(120),
  name: z.string().trim().min(2, 'Nhập họ tên').max(80),
  role: roleEnum,
  stores,
})

export const UserPatch = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: roleEnum.optional(),
  stores: stores.optional(),
  disabled: z.boolean().optional(),
  disabledNote: z.string().trim().max(200).optional(),
  unlock: z.literal(true).optional(),
  reset2fa: z.literal(true).optional(),
  resetPassword: z.literal(true).optional(),
})
