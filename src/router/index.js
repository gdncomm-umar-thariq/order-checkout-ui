import { createRouter, createWebHistory } from 'vue-router'
import CheckoutView from '@/views/CheckoutView.vue'
import LoginView from '@/views/LoginView.vue'
import OrderDetailView from '@/views/OrderDetailView.vue'
import OrderSuccessView from '@/views/OrderSuccessView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/checkout' },
    { path: '/checkout', name: 'checkout', component: CheckoutView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/orders/:orderNumber', name: 'order-detail', component: OrderDetailView },
    { path: '/orders/:orderNumber/success', name: 'order-success', component: OrderSuccessView },
  ],
})
