<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createOrder, payOrder } from '@/api/orders'
import { clearAttempt, keyFor, loadAttempt } from '@/utils/checkoutAttempt'
import { FIELDS, backendMessage, clean, validate } from '@/utils/deliveryDetails'
import { formatMoney } from '@/utils/money'

const MAX_QUANTITY = 10

const route = useRoute()
const router = useRouter()

// TODO: load this from the Product service. For now it matches the fake product in OrderService.
const product = {
  productId: route.query.productId ?? 'P1',
  merchantId: route.query.merchantId ?? 'M1',
  name: 'Demo Phone',
  merchantName: 'Demo Store',
  unitPrice: 19999,
}

// Only for show for now: the backend has one DUMMY method, so this choice is not sent.
const paymentMethods = [
  { id: 'VIRTUAL_ACCOUNT', title: 'Virtual Account', note: 'Bank BCA' },
  { id: 'CARD', title: 'Credit / Debit Card', note: 'Full or 0% installments' },
  { id: 'COD', title: 'Cash on Delivery', note: 'Pay when it arrives' },
]
const paymentMethod = ref('VIRTUAL_ACCOUNT')

// If the page was refreshed in the middle of paying, fill the form again
const lastOrder = loadAttempt()?.order

const quantity = ref(lastOrder?.quantity ?? 1)
const details = reactive(Object.fromEntries(FIELDS.map((f) => [f.key, lastOrder?.[f.key] ?? ''])))

const editing = ref(!lastOrder) // true = show the form, false = show the saved card
const errors = ref({})          // { fieldKey: message }
const pageError = ref('')       // message above the Pay button
const paying = ref(false)

// Preview only. The backend works out the real price itself.
const total = computed(() => product.unitPrice * quantity.value)

const addressText = computed(() =>
  [details.shipLine1, details.shipLine2, details.shipCity, details.shipState, details.shipPincode]
    .filter(Boolean)
    .join(', '),
)

/** Opens the form and puts the cursor in the first bad field. */
async function showFieldErrors(fieldErrors) {
  errors.value = fieldErrors
  editing.value = true
  await nextTick()
  const first = FIELDS.find((f) => fieldErrors[f.key])
  document.getElementById(first?.key)?.focus()
}

/** Checks the form. Closes it if all is good. */
function saveDetails() {
  Object.assign(details, clean(details))
  const found = validate(details)
  if (Object.keys(found).length > 0) {
    showFieldErrors(found)
    return false
  }
  errors.value = {}
  editing.value = false
  return true
}

async function pay() {
  if (paying.value || !saveDetails()) return

  paying.value = true
  pageError.value = ''
  try {
    const order = {
      productId: product.productId,
      merchantId: product.merchantId,
      quantity: quantity.value,
      ...details,
    }

    // 1. Create the PENDING order   2. Pay for it
    const created = await createOrder(order, keyFor(order))
    // To test a declined card, open /checkout?simulateFailure=true
    const paid = await payOrder(created.orderNumber, route.query.simulateFailure === 'true')

    clearAttempt() // this order is finished, so the next Pay gets a new key

    if (paid.status === 'PAYMENT_FAILED') {
      pageError.value = 'Your payment was declined and you were not charged. Please try again.'
      return
    }

    await router.push({
      name: 'order-success',
      params: { orderNumber: paid.orderNumber },
      // The order API doesn't return these, so hand them to the next page
      state: { email: details.customerEmail, address: addressText.value },
    })
  } catch (error) {
    handleError(error)
  } finally {
    paying.value = false
  }
}

function handleError(error) {
  if (error.fields) {
    // 400: the backend rejected some fields
    const fieldErrors = {}
    for (const [key, message] of Object.entries(error.fields)) {
      if (key in details) fieldErrors[key] = backendMessage(key, message)
      else pageError.value = `${key} ${message}`
    }
    if (Object.keys(fieldErrors).length > 0) showFieldErrors(fieldErrors)
  } else if (error.status === 409) {
    // This order already failed earlier: the next click makes a new one
    clearAttempt()
    pageError.value = 'That order can no longer be paid. Press Pay to place a new one.'
  } else if (error.status) {
    pageError.value = error.message
  } else {
    // fetch itself failed. Pressing Pay again is safe: the key stays the same
    pageError.value = "We can't reach the server. Check your connection and press Pay again."
  }
}
</script>

<template>
  <main class="page">
    <h1>Checkout</h1>

    <div class="columns">
      <div class="column">
        <!-- Delivery details: the form, or the saved card with a pencil -->
        <section class="card">
          <form v-if="editing" novalidate @submit.prevent="saveDetails">
            <h2>Delivery details</h2>
            <div class="fields">
              <div v-for="field in FIELDS" :key="field.key" class="field">
                <label :for="field.key">{{ field.label }}</label>
                <input
                  :id="field.key"
                  v-model="details[field.key]"
                  :type="field.type ?? 'text'"
                  :inputmode="field.inputmode"
                  :autocomplete="field.autocomplete"
                  :disabled="paying"
                  :aria-invalid="Boolean(errors[field.key])"
                  :aria-describedby="errors[field.key] ? `${field.key}-error` : undefined"
                  @input="delete errors[field.key]"
                />
                <p v-if="errors[field.key]" :id="`${field.key}-error`" class="error">
                  {{ errors[field.key] }}
                </p>
              </div>
            </div>
            <button type="submit" class="button">Save details</button>
          </form>

          <div v-else class="saved">
            <div>
              <h2>{{ details.customerName }} ({{ details.customerEmail }})</h2>
              <p>{{ addressText }}</p>
              <p class="muted">{{ details.customerPhone }}</p>
            </div>
            <button
              type="button"
              class="icon-button"
              aria-label="Edit delivery details"
              :disabled="paying"
              @click="editing = true"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3" />
              </svg>
            </button>
          </div>
        </section>

        <!-- Product and quantity -->
        <section class="card product">
          <svg class="product-image" viewBox="0 0 88 112" aria-hidden="true">
            <rect width="88" height="112" rx="8" fill="#e4eefa" />
            <rect x="26" y="16" width="36" height="80" rx="6" fill="#fff" stroke="#2474d6" stroke-width="2" />
            <path d="M39 89h10" stroke="#2474d6" stroke-width="2" stroke-linecap="round" />
          </svg>
          <div class="product-info">
            <h2>{{ product.name }}</h2>
            <p class="muted">Sold by {{ product.merchantName }}</p>
            <p>{{ formatMoney(product.unitPrice) }} each</p>
          </div>
          <div class="stepper" role="group" aria-label="Quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              :disabled="paying || quantity <= 1"
              @click="quantity--"
            >
              −
            </button>
            <span aria-live="polite">{{ quantity }}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              :disabled="paying || quantity >= MAX_QUANTITY"
              @click="quantity++"
            >
              +
            </button>
          </div>
        </section>
      </div>

      <div class="column">
        <fieldset class="card methods" :disabled="paying">
          <legend>Payment methods</legend>
          <label v-for="method in paymentMethods" :key="method.id" class="method">
            <span>
              {{ method.title }}
              <small class="muted">{{ method.note }}</small>
            </span>
            <input v-model="paymentMethod" type="radio" name="paymentMethod" :value="method.id" />
          </label>
        </fieldset>

        <section class="card">
          <h2>Payment details</h2>
          <dl class="amounts">
            <div><dt>Total price (x{{ quantity }})</dt><dd>{{ formatMoney(total) }}</dd></div>
            <div><dt>Shipping cost</dt><dd>Free</dd></div>
            <div><dt>Handling fee</dt><dd>{{ formatMoney(0) }}</dd></div>
            <div><dt>Discount</dt><dd>{{ formatMoney(0) }}</dd></div>
            <div class="total"><dt>Total payment</dt><dd>{{ formatMoney(total) }}</dd></div>
          </dl>
        </section>

        <p v-if="pageError" class="alert" role="alert">{{ pageError }}</p>

        <button type="button" class="button primary" :disabled="paying" @click="pay">
          {{ paying ? 'Paying…' : `Pay ${formatMoney(total)}` }}
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}
.column {
  display: grid;
  gap: 24px;
}

.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 16px 0 20px;
}
.field label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
}
.field input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--field-border);
  border-radius: 8px;
  background: #fff;
}
.field input[aria-invalid='true'] {
  border-color: var(--danger);
}
.error {
  margin-top: 4px;
  color: var(--danger);
  font-size: 14px;
}

.saved {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.saved > div {
  min-width: 0;
  overflow-wrap: anywhere;
}
.saved p {
  margin-top: 8px;
}
.icon-button {
  flex: none;
  width: 44px;
  height: 44px;
  margin: -8px -8px 0 0;
  border: 0;
  border-radius: 8px;
  background: none;
  cursor: pointer;
}
.icon-button:hover {
  background: var(--accent-soft);
}
.icon-button path {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
}

.product {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.product-image {
  flex: none;
  width: 88px;
  height: 112px;
}
.product-info {
  flex: 1 1 140px;
}
.product-info p {
  margin-top: 6px;
}
.stepper {
  display: flex;
  align-items: center;
  align-self: flex-end;
  margin-left: auto;
  border: 1px solid var(--field-border);
  border-radius: 8px;
}
.stepper button {
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  font-size: 20px;
  cursor: pointer;
}
.stepper button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.stepper span {
  min-width: 28px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.methods {
  min-width: 0;
  margin: 0;
}
.methods legend {
  float: left; /* keeps the title inside the card border */
  width: 100%;
  margin-bottom: 8px;
  padding: 0;
  font-size: 18px;
  font-weight: 600;
}
.method {
  display: flex;
  clear: both;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  cursor: pointer;
}
.method small {
  display: block;
  font-size: 14px;
}
.method input {
  flex: none;
  width: 20px;
  height: 20px;
  accent-color: var(--accent);
}

.amounts {
  margin: 16px 0 0;
}
.amounts div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
}
.amounts dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}
.amounts .total {
  margin-top: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  font-size: 18px;
  font-weight: 600;
}

@media (max-width: 800px) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 480px) {
  .fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
