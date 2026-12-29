<script setup>
import { ref, watch } from 'vue'
import { getCart, removeCartItem, updateCartItem } from '@/api/cart'
import ProductImage from '@/components/ProductImage.vue'
import QuantityStepper from '@/components/QuantityStepper.vue'
import { formatMoney } from '@/utils/money'
import { session } from '@/utils/session'

const items = ref(null)   // null = still loading
const error = ref('')
const busyId = ref(null)  // the item being changed right now

async function load() {
  const owner = session.value
  items.value = null
  error.value = ''
  try {
    const cart = await getCart()
    if (session.value === owner) items.value = cart // ignore it if someone logged in or out meanwhile
  } catch (e) {
    showError(e)
  }
}

async function changeQuantity(item, quantity) {
  await change(item, async () => {
    Object.assign(item, await updateCartItem(item.id, quantity))
  })
}

async function remove(item) {
  await change(item, async () => {
    await removeCartItem(item.id)
    items.value = items.value.filter((i) => i.id !== item.id)
  })
}

/** Runs one change, and turns off that item's buttons until it is done. */
async function change(item, action) {
  busyId.value = item.id
  error.value = ''
  try {
    await action()
  } catch (e) {
    if (e.status === 404) await load() // already removed, for example in another tab
    else showError(e)
  } finally {
    busyId.value = null
  }
}

function showError(e) {
  error.value = e.status ? e.message : "We can't reach the server. Please try again."
}

// Load now, and again after login or logout: that is a different cart
watch(session, load, { immediate: true })
</script>

<template>
  <main class="page cart">
    <h1>Cart</h1>

    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <p v-else-if="!items" class="muted">Loading your cart…</p>
    <p v-if="items?.length === 0">Your cart is empty.</p>

    <ul v-if="items?.length">
      <li v-for="item in items" :key="item.id" class="card">
        <div class="product">
          <ProductImage />
          <div>
            <h2>{{ item.productName }}</h2>
            <p class="muted">Sold by {{ item.merchantName }}</p>
            <p>{{ formatMoney(item.unitPrice) }} each</p>
            <p class="total">Total: {{ formatMoney(item.total) }}</p>
          </div>
        </div>

        <div class="actions">
          <QuantityStepper
            :model-value="item.quantity"
            :disabled="busyId === item.id"
            @update:model-value="changeQuantity(item, $event)"
          />
          <button
            type="button"
            class="remove"
            :aria-label="`Remove ${item.productName}`"
            :disabled="busyId === item.id"
            @click="remove(item)"
          >
            Remove
          </button>
          <!-- Checkout is for one item: the URL says which one and how many -->
          <RouterLink
            :to="{
              name: 'checkout',
              query: {
                productId: item.productId,
                merchantId: item.merchantId,
                quantity: item.quantity,
                cartItemId: item.id, // checkout removes it from the cart once it is bought
              },
            }"
            class="button primary buy"
          >
            Buy now
          </RouterLink>
        </div>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.cart {
  max-width: 760px;
}
.alert {
  margin-bottom: 24px;
}
ul {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.product {
  display: flex;
  gap: 20px;
}
.product p {
  margin-top: 4px;
}
.total {
  font-weight: 600;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-top: 20px;
}
.remove {
  min-height: 44px;
  padding: 0 8px;
  border: 0;
  background: none;
  color: var(--danger);
  cursor: pointer;
}
.remove:hover {
  text-decoration: underline;
}
.remove:disabled {
  opacity: 0.5;
  cursor: progress;
}
.buy {
  width: auto;
  min-width: 140px;
  margin-left: auto;
}
</style>
