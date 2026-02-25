import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useRawMaterialStore } from '@/stores/rawMaterial'
import * as api from '@/services/api'

vi.mock('@/services/api', () => ({
  rawMaterialApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  }
}))

describe('useRawMaterialStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchAll populates items', async () => {
    const mockData = [{ id: 1, code: 'FL001', name: 'Flour', stockQuantity: 500, unit: 'g' }]
    api.rawMaterialApi.getAll.mockResolvedValue({ data: mockData })

    const store = useRawMaterialStore()
    await store.fetchAll()

    expect(store.items).toEqual(mockData)
    expect(store.loading).toBe(false)
  })

  it('fetchAll sets error on failure', async () => {
    api.rawMaterialApi.getAll.mockRejectedValue(new Error('Network error'))

    const store = useRawMaterialStore()
    await store.fetchAll()

    expect(store.items).toEqual([])
    expect(store.error).toBeTruthy()
  })

  it('create calls api and reloads list', async () => {
    // FIX: o teste antigo esperava push direto — agora valida que fetchAll é chamado
    const newItem = { id: 2, code: 'SG001', name: 'Sugar', stockQuantity: 200, unit: 'g' }
    api.rawMaterialApi.create.mockResolvedValue({ data: newItem })
    api.rawMaterialApi.getAll.mockResolvedValue({ data: [newItem] })

    const store = useRawMaterialStore()
    await store.create({ code: 'SG001', name: 'Sugar', stockQuantity: 200, unit: 'g' })

    expect(api.rawMaterialApi.create).toHaveBeenCalledTimes(1)
    expect(api.rawMaterialApi.getAll).toHaveBeenCalledTimes(1)
    expect(store.items).toContainEqual(newItem)
  })

  it('update calls api and reloads list', async () => {
    // FIX: o teste antigo substituía manualmente — agora valida que fetchAll é chamado
    const updated = { id: 1, code: 'FL001', name: 'Flour Premium', stockQuantity: 750, unit: 'g' }
    api.rawMaterialApi.update.mockResolvedValue({ data: updated })
    api.rawMaterialApi.getAll.mockResolvedValue({ data: [updated] })

    const store = useRawMaterialStore()
    store.items = [{ id: 1, code: 'FL001', name: 'Flour', stockQuantity: 500, unit: 'g' }]

    await store.update(1, { name: 'Flour Premium', stockQuantity: 750 })

    expect(api.rawMaterialApi.update).toHaveBeenCalledTimes(1)
    expect(store.items[0].name).toBe('Flour Premium')
  })

  it('remove deletes item from list without extra fetch', async () => {
    const store = useRawMaterialStore()
    store.items = [
      { id: 1, code: 'FL001', name: 'Flour', stockQuantity: 500, unit: 'g' },
      { id: 2, code: 'SG001', name: 'Sugar', stockQuantity: 200, unit: 'g' }
    ]
    api.rawMaterialApi.delete.mockResolvedValue({})

    await store.remove(1)

    expect(store.items).toHaveLength(1)
    expect(store.items[0].id).toBe(2)
    // remove é otimista — não precisa refetch
    expect(api.rawMaterialApi.getAll).not.toHaveBeenCalled()
  })
})