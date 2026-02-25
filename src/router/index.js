import { createRouter, createWebHistory } from 'vue-router'
import RawMaterialsView from '@/views/RawMaterialsView.vue'
import ProductsView from '@/views/ProductsView.vue'
import ProductionView from '@/views/ProductionView.vue'

const routes = [
  { path: '/', redirect: '/raw-materials' },
  { path: '/raw-materials', component: RawMaterialsView },
  { path: '/products', component: ProductsView },
  { path: '/production', component: ProductionView }
]

export const router = createRouter({
  history: createWebHistory(),
  routes
})