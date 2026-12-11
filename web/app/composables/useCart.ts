export interface CartLine {
  id: number
  slug: string
  name: string
  code: string
  price: number          // giá lúc thêm vào giỏ, chỉ để hiển thị — server tính lại khi đặt
  image: string
  type: string
  category: string
  qty: number
}

const KEY = 'th_cart'

/** Giỏ hàng lưu localStorage (khách không cần tài khoản). Nạp sau khi app mount để không lệch SSR. */
export function useCart() {
  const lines = useState<CartLine[]>('cart', () => [])
  const save = (next: CartLine[]): void => {
    lines.value = next
    if (import.meta.client) localStorage.setItem(KEY, JSON.stringify(next))
  }
  const load = (): void => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(KEY) || '[]')
      lines.value = Array.isArray(v) ? (v as CartLine[]).filter(l => Number.isInteger(l.id) && l.qty > 0) : []
    } catch {
      lines.value = []
    }
  }
  const add = (p: Product, qty = 1): void => {
    const has = lines.value.some(l => l.id === p.id)
    save(has
      ? lines.value.map(l => (l.id === p.id ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
      : [...lines.value, { id: p.id, slug: p.slug, name: p.name, code: p.code, price: p.price, image: p.images[0] ?? '', type: p.type, category: p.category, qty }])
  }
  const setQty = (id: number, qty: number): void =>
    save(qty < 1 ? lines.value.filter(l => l.id !== id) : lines.value.map(l => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l)))
  const count = computed(() => lines.value.reduce((a, l) => a + l.qty, 0))
  const total = computed(() => lines.value.reduce((a, l) => a + l.price * l.qty, 0))
  return { lines, load, add, setQty, remove: (id: number) => setQty(id, 0), clear: () => save([]), count, total }
}
