import { defineStore } from 'pinia'
import { ref } from 'vue'
import { productApi } from '@/services/api'

export const useProductStore = defineStore('product', () => {
  const items = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const res = await productApi.getAll()
      items.value = res.data
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function create(data) {
    const res = await productApi.create(data)
    items.value.push(res.data)
  }

  async function update(id, data) {
    const res = await productApi.update(id, data)
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) items.value[idx] = res.data
  }

  async function remove(id) {
    await productApi.delete(id)
    items.value = items.value.filter(i => i.id !== id)
  }

  return { items, loading, error, fetchAll, create, update, remove }
})