<script setup>
import { nextTick, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login, register } from '@/api/auth'
import GoogleSignIn from '@/components/GoogleSignIn.vue'
import { FORMATS } from '@/utils/deliveryDetails'
import { afterLogin } from '@/utils/redirect'

const FIELDS = [
  { key: 'fullName', label: 'Full name', type: 'text', autocomplete: 'name' },
  { key: 'email', label: 'Email', type: 'email', autocomplete: 'username' },
  { key: 'password', label: 'Password (at least 8 characters)', type: 'password', autocomplete: 'new-password' },
]

const route = useRoute()
const router = useRouter()

const form = reactive({ fullName: '', email: '', password: '' })
const errors = ref({})    // { fieldKey: message }
const pageError = ref('') // message above the form
const loading = ref(false)

/** The same rules as RegisterRequest in user-service. */
function validate(details) {
  const found = {}
  if (!details.fullName) found.fullName = 'Enter your name'
  if (!FORMATS.customerEmail.pattern.test(details.email)) found.email = FORMATS.customerEmail.message
  if (details.password.length < 8) found.password = 'Use at least 8 characters'
  // BCrypt can only read the first 72 bytes
  else if (new TextEncoder().encode(details.password).length > 72) found.password = 'This password is too long'
  return found
}

/** Shows the messages and puts the cursor in the first bad field. */
async function showErrors(found) {
  errors.value = found
  await nextTick()
  document.getElementById(FIELDS.find((f) => found[f.key]).key).focus()
}

async function submit() {
  if (loading.value) return
  pageError.value = ''

  const details = { ...form, fullName: form.fullName.trim(), email: form.email.trim() }
  const found = validate(details)
  if (Object.keys(found).length > 0) return showErrors(found)

  loading.value = true
  try {
    await register(details)
  } catch (e) {
    loading.value = false
    if (e.status === 409) showErrors({ email: 'This email already has an account. Log in instead.' })
    else if (e.status === 400) pageError.value = 'Please check your details and try again.'
    else pageError.value = e.status ? e.message : "We can't reach the server. Please try again."
    return
  }

  // The account exists now, so log straight in
  try {
    await login(details.email, details.password)
    router.push(afterLogin(route))
  } catch {
    router.push({ name: 'login', query: route.query })
  }
}
</script>

<template>
  <main class="page form-page">
    <h1>Sign up</h1>
    <form class="card" novalidate @submit.prevent="submit">
      <p v-if="pageError" class="alert" role="alert">{{ pageError }}</p>

      <div v-for="field in FIELDS" :key="field.key" class="field">
        <label :for="field.key">{{ field.label }}</label>
        <input
          :id="field.key"
          v-model="form[field.key]"
          :type="field.type"
          :autocomplete="field.autocomplete"
          :aria-invalid="Boolean(errors[field.key])"
          :aria-describedby="errors[field.key] ? `${field.key}-error` : undefined"
          @input="delete errors[field.key]"
        />
        <p v-if="errors[field.key]" :id="`${field.key}-error`" class="error">{{ errors[field.key] }}</p>
      </div>

      <button type="submit" class="button primary" :disabled="loading">
        {{ loading ? 'Creating your account…' : 'Sign up' }}
      </button>
    </form>
    <GoogleSignIn />
    <p class="below-form">
      Already have an account?
      <RouterLink :to="{ name: 'login', query: route.query }">Log in</RouterLink>
    </p>
  </main>
</template>
