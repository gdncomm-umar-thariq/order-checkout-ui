import { createRouter, createWebHistory } from 'vue-router'
import { session } from '@/utils/session'
import CartView from '@/views/CartView.vue'
import CheckoutView from '@/views/CheckoutView.vue'
import LoginView from '@/views/LoginView.vue'
import OrderDetailView from '@/views/OrderDetailView.vue'
import OrderHistoryView from '@/views/OrderHistoryView.vue'
import OrderSuccessView from '@/views/OrderSuccessView.vue'
import SignUpView from '@/views/SignUpView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/checkout' },
    { path: '/cart', name: 'cart', component: CartView },
    { path: '/checkout', name: 'checkout', component: CheckoutView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/signup', name: 'sign-up', component: SignUpView },
    {
      path: '/orders',
      name: 'order-history',
      component: OrderHistoryView,
      meta: { loginRequired: true },
    },
    { path: '/orders/:orderNumber', name: 'order-detail', component: OrderDetailView },
    { path: '/orders/:orderNumber/success', name: 'order-success', component: OrderSuccessView },
  ],
})

// Runs before every page change. A guest who opens a login-only page goes to the login page,
// and "redirect" remembers where they wanted to go.
router.beforeEach((to) => {
  if (to.meta.loginRequired && !session.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

export default router
