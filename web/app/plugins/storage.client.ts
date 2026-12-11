// Nạp giỏ hàng, danh sách đơn từ localStorage sau khi hydrate xong (tránh lệch HTML server/trình duyệt).
export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.hook('app:mounted', () => {
    useCart().load()
    useMyOrders().load()
  })
})
