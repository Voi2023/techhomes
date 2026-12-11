export interface Catalog { categories: (Category & { types: string[] })[]; brands: string[] }

/** Danh mục + loại + thương hiệu (cache 5 phút ở server), dùng cho menu và trang chủ. */
export const useCatalog = () => useFetch<Catalog>('/api/catalog', { key: 'catalog', default: () => ({ categories: [], brands: [] }) })
