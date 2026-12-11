export type SheetKind = 'cart' | 'lead' | 'callback'
export interface SheetState { kind: SheetKind; product?: { name: string; code: string } }

let timer: ReturnType<typeof setTimeout> | undefined

/** Toast + sheet (giỏ hàng, nhận báo giá, gọi lại) dùng chung toàn site. */
export function useUi() {
  const toastMsg = useState('toast', () => '')
  const sheet = useState<SheetState | null>('sheet', () => null)
  const toast = (m: string): void => {
    toastMsg.value = m
    clearTimeout(timer)
    timer = setTimeout(() => { toastMsg.value = '' }, 2400)
  }
  return { toastMsg, toast, sheet, open: (s: SheetState) => { sheet.value = s }, close: () => { sheet.value = null } }
}
