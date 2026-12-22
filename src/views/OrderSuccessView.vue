<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getOrder } from '@/api/orders'
import { formatMoney } from '@/utils/money'

const route = useRoute()

const order = ref(null)
const error = ref('')

// Handed over by the checkout page. Empty if someone opens this link directly.
const { email, address } = window.history.state

// What to say for each order status
const MESSAGES = {
  CONFIRMED: { title: 'Thank you for your order!' },
  PAID: { title: 'Payment received', text: 'We are confirming your order now.' },
  PENDING: { title: 'Payment not finished', text: 'This order has not been paid yet.' },
  PAYMENT_FAILED: { title: 'Payment declined', text: 'You were not charged for this order.' },
  REFUNDED: { title: 'Order refunded', text: 'This item went out of stock, so we refunded your payment.' },
}
const message = computed(() => MESSAGES[order.value.status])
const confirmed = computed(() => order.value.status === 'CONFIRMED')

onMounted(async () => {
  try {
    order.value = await getOrder(route.params.orderNumber)
  } catch (e) {
    error.value = e.status ? e.message : "We can't reach the server. Refresh the page to try again."
  }
})
</script>

<template>
  <main class="page narrow">
    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <p v-else-if="!order" class="muted">Loading your order…</p>

    <section v-else class="card success">
      <svg v-if="confirmed" class="tick" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" />
        <path d="M22 42l12 12 25-27" />
      </svg>

      <h1>{{ message.title }}</h1>
      <p>Order number: {{ order.orderNumber }}</p>
      <p v-if="message.text" class="muted">{{ message.text }}</p>
      <p v-if="confirmed && email" class="muted">
        We're sending a confirmation email to<br />
        <span class="email">{{ email }}</span>
      </p>

      <div class="card summary">
        <h2>Order summary</h2>
        <div class="row">
          <span>{{ order.productName }}</span>
          <span>x{{ order.quantity }}</span>
        </div>
        <div class="row strong">
          <span>{{ confirmed ? 'Total paid' : 'Order total' }}</span>
          <span>{{ formatMoney(order.total) }}</span>
        </div>
        <div v-if="address" class="address">
          <p class="muted">Delivery address</p>
          <p>{{ address }}</p>
        </div>
      </div>

      <RouterLink :to="{ name: 'checkout' }" class="button">Continue shopping</RouterLink>
    </section>
  </main>
</template>

<style scoped>
.narrow {
  max-width: 600px;
}
.success {
  padding: 40px 32px 32px;
  text-align: center;
}
.success h1 {
  margin-bottom: 8px;
  font-size: 24px;
}
.success > p {
  margin-top: 8px;
}
.tick {
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
  fill: var(--accent-soft);
  stroke: var(--accent);
  stroke-width: 2.5;
}
.tick path {
  fill: none;
  stroke-width: 4;
}
.email {
  color: var(--text);
  overflow-wrap: anywhere;
}
.summary {
  margin: 28px 0 24px;
  text-align: left;
}
.summary h2 {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}
.row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 14px;
}
.strong {
  font-weight: 600;
}
.address {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
</style>
