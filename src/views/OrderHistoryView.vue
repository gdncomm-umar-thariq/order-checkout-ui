<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getMyOrders } from '@/api/orders'
import ProductImage from '@/components/ProductImage.vue'
import { formatMoney } from '@/utils/money'
import { ORDER_STATUS } from '@/utils/orderStatus'
import { session } from '@/utils/session'

const router = useRouter()

const orders = ref(null) // null = still loading
const error = ref('')
const filter = ref('ALL')

const shownOrders = computed(() =>
  filter.value === 'ALL' ? orders.value : orders.value.filter((o) => o.status === filter.value),
)

/** "2026-12-22T10:04:16Z" -> "22 Dec 2026" */
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', { dateStyle: 'medium' })
}

onMounted(async () => {
  try {
    orders.value = await getMyOrders()
  } catch (e) {
    error.value = e.status ? e.message : "We can't reach the server. Refresh the page to try again."
  }
})

// Logged out, or the login expired: this page is only for logged-in users
watch(session, (now) => {
  if (!now) router.push({ name: 'login', query: { redirect: '/orders' } })
})
</script>

<template>
  <main class="page history">
    <h1>My orders</h1>

    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <p v-else-if="!orders" class="muted">Loading your orders…</p>
    <p v-else-if="orders.length === 0">You haven't placed any orders yet.</p>

    <template v-else>
      <label class="filter">
        <span>Status</span>
        <select v-model="filter">
          <option value="ALL">All</option>
          <option v-for="(status, key) in ORDER_STATUS" :key="key" :value="key">
            {{ status.label }}
          </option>
        </select>
      </label>

      <p v-if="shownOrders.length === 0">No orders with this status.</p>

      <ul>
        <li v-for="order in shownOrders" :key="order.orderNumber">
          <RouterLink
            :to="{ name: 'order-detail', params: { orderNumber: order.orderNumber } }"
            class="card order"
          >
            <div class="top">
              <span>Order ID: {{ order.orderNumber }}</span>
              <strong class="status" :class="ORDER_STATUS[order.status].tone">
                {{ ORDER_STATUS[order.status].label }}
              </strong>
            </div>
            <div class="product">
              <ProductImage />
              <div>
                <h2>{{ order.productName }} (x{{ order.quantity }})</h2>
                <p class="muted">Sold by {{ order.merchantName }}</p>
                <p class="muted">Placed on {{ formatDate(order.createdAt) }}</p>
                <p>Total: {{ formatMoney(order.total) }}</p>
              </div>
            </div>
          </RouterLink>
        </li>
      </ul>
    </template>
  </main>
</template>

<style scoped>
.history {
  max-width: 760px;
}
.filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}
.filter select {
  min-width: 180px;
  padding: 10px 12px;
  border: 1px solid var(--field-border);
  border-radius: 8px;
  background: #fff;
  color: inherit;
  font: inherit;
}
ul {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.order {
  display: block;
  color: inherit;
  text-decoration: none;
}
.order:hover {
  border-color: var(--accent);
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  margin-bottom: 16px;
}
.product {
  display: flex;
  gap: 20px;
}
.product p {
  margin-top: 4px;
}
</style>
