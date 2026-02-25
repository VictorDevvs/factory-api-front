import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import ProductionView from '@/views/ProductionView.vue'
import * as api from '@/services/api'
import enUS from '@/i18n/en-US.json'

vi.mock('@/services/api', () => ({
  productionApi: { optimize: vi.fn() }
}))

vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ show: vi.fn() })
}))

// Stub AppToast to avoid teleport issues in tests
vi.mock('@/components/AppToast.vue', () => ({
  default: { template: '<div />' }
}))

const i18n = createI18n({ legacy: false, locale: 'en-US', messages: { 'en-US': enUS } })

function mountComponent() {
  return mount(ProductionView, {
    global: {
      plugins: [createPinia(), i18n],
      stubs: { Teleport: true }
    }
  })
}

describe('ProductionView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('renders run button initially', () => {
    const wrapper = mountComponent()
    expect(wrapper.find('.run-btn').exists()).toBe(true)
    expect(wrapper.find('.idle-state').exists()).toBe(true)
  })

  it('shows results after optimization', async () => {
    const mockResult = {
      totalValue: 45.00,
      suggestions: [
        { productCode: 'CK001', productName: 'Cake', quantityToProduce: 2, unitValue: 15.00, totalItemValue: 30.00 },
        { productCode: 'BRD001', productName: 'Bread', quantityToProduce: 3, unitValue: 5.00, totalItemValue: 15.00 }
      ]
    }
    api.productionApi.optimize.mockResolvedValue({ data: mockResult })

    const wrapper = mountComponent()
    await wrapper.find('.run-btn').trigger('click')
    await new Promise(r => setTimeout(r, 50))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.total-value').exists()).toBe(true)
    expect(wrapper.findAll('.result-row')).toHaveLength(2)
  })

  it('shows empty message when no production possible', async () => {
    api.productionApi.optimize.mockResolvedValue({ data: { totalValue: 0, suggestions: [] } })

    const wrapper = mountComponent()
    await wrapper.find('.run-btn').trigger('click')
    await new Promise(r => setTimeout(r, 50))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.empty').exists()).toBe(true)
  })
})