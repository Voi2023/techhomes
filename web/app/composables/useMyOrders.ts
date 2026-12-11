export interface MyOrder { id: string; phone: string; at: number; total: number }

/** Đơn đã đặt trên máy này (để tra lại nhanh). Dữ liệu thật vẫn lấy từ server bằng mã đơn + SĐT. */
export function useMyOrders() {
  const list = useState<MyOrder[]>('my-orders', () => [])
  const load = (): void => {
    try { list.value = JSON.parse(localStorage.getItem('th_orders') || '[]') as MyOrder[] } catch { list.value = [] }
  }
  const remember = (o: MyOrder): void => {
    list.value = [o, ...list.value.filter(x => x.id !== o.id)].slice(0, 20)
    localStorage.setItem('th_orders', JSON.stringify(list.value))
  }
  return { list, load, remember }
}
