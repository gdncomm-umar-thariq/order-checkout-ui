<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getOrder } from '@/api/orders'
import ProductImage from '@/components/ProductImage.vue'
import { formatMoney } from '@/utils/money'
import { ORDER_STATUS } from '@/utils/orderStatus'

const route = useRoute()

const order = ref(null)
const error = ref('')

const status = computed(() => ORDER_STATUS[order.value.status])

// "2026-12-22T10:04:16Z" -> "22 December 2026 at 3:34 pm" (in the buyer's own time zone)
const placedOn = computed(() =>
  new Date(order.value.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }),
)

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
    <h1>Order</h1>

    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <p v-else-if="!order" class="muted">Loading your order…</p>

    <template v-else>
      <section class="card">
        <div class="top">
          <h2>Order ID: {{ order.orderNumber }}</h2>
          <strong :class="status.tone">{{ status.label }}</strong>
        </div>
        <p class="muted">Placed on {{ placedOn }}</p>
        <p v-if="status.text" class="status-text">{{ status.text }}</p>

        <div class="product">
          <ProductImage />
          <div>
            <h2>{{ order.productName }}</h2>
            <p class="muted">Sold by {{ order.merchantName }}</p>
            <p>{{ formatMoney(order.unitPrice) }} x {{ order.quantity }}</p>
          </div>
        </div>
      </section>

      <section class="card">
        <h2>Payment details</h2>
        <dl class="amounts">
          <div><dt>Total price (x{{ order.quantity }})</dt><dd>{{ formatMoney(order.subtotal) }}</dd></div>
          <div>
            <dt>Shipping cost</dt>
            <dd>{{ order.shipping > 0 ? formatMoney(order.shipping) : 'Free' }}</dd>
          </div>
          <div><dt>Handling fee</dt><dd>{{ formatMoney(order.handlingFee) }}</dd></div>
          <div><dt>Discount</dt><dd>{{ formatMoney(-order.discount || 0) }}</dd></div>
          <div class="total"><dt>Order total</dt><dd>{{ formatMoney(order.total) }}</dd></div>
        </dl>
      </section>
    </template>

    <RouterLink :to="{ name: 'checkout' }" class="button">Continue shopping</RouterLink>
  </main>
</template>

<style scoped>
.card {
  margin-bottom: 24px;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  margin-bottom: 4px;
}
.good {
  color: #1b7a35;
}
.waiting {
  color: #9a5b00;
}
.bad {
  color: var(--danger);
}
.status-text {
  margin-top: 8px;
}
.product {
  display: flex;
  gap: 20px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}
.product p {
  margin-top: 6px;
}
.alert {
  margin-bottom: 24px;
}
</style>
