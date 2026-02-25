import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProductStore } from '@/stores/product'
import * as api from '@/services/api'

vi.mock('@/services/api', () => ({
  productApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  }
}))

const mockProduct = {
  id: 1,
  code: 'BRD001',
  name: 'Bread',
  saleValue: 5.00,
  compositions: [{ id: 1, rawMaterial: { id: 1, name: 'Flour' }, requiredQuantity: 200 }]
}

describe('useProductStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchAll populates items with compositions', async () => {
    api.productApi.getAll.mockResolvedValue({ data: [mockProduct] })

    const store = useProductStore()
    await store.fetchAll()

    expect(store.items).toHaveLength(1)
    expect(store.items[0].compositions).toHaveLength(1)
  })

  it('create adds product with compositions', async () => {
    api.productApi.create.mockResolvedValue({ data: mockProduct })
    const store = useProductStore()

    await store.create({
      code: 'BRD001',
      name: 'Bread',
      saleValue: 5.00,
      compositions: [{ rawMaterialId: 1, requiredQuantity: 200 }]
    })

    expect(store.items).toHaveLength(1)
    expect(store.items[0].name).toBe('Bread')
  })

  it('remove deletes product by id', async () => {
    const store = useProductStore()
    store.items = [mockProduct, { ...mockProduct, id: 2, code: 'CK001', name: 'Cake' }]
    api.productApi.delete.mockResolvedValue({})

    await store.remove(1)

    expect(store.items).toHaveLength(1)
    expect(store.items[0].name).toBe('Cake')
  })
})