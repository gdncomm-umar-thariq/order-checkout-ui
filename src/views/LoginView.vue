<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/api/auth'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  if (loading.value) return
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter your email and password.'
    return
  }

  loading.value = true
  error.value = ''
  try {
    await login(email.value.trim(), password.value)
    // Go back to the page that asked for login. Only our own pages, never another website
    const target = String(route.query.redirect ?? '')
    router.push(/^\/(?![/\\])/.test(target) ? target : { name: 'checkout' })
  } catch (e) {
    if (!e.status) error.value = "We can't reach the server. Please try again."
    // 400 = not a real email address, 401 = wrong email or password
    else if (e.status === 400 || e.status === 401) error.value = 'Wrong email or password.'
    else error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="page login">
    <h1>Log in</h1>
    <form class="card" novalidate @submit.prevent="submit">
      <p v-if="error" class="alert" role="alert">{{ error }}</p>

      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" autocomplete="username" />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" autocomplete="current-password" />
      </div>

      <button type="submit" class="button primary" :disabled="loading">
        {{ loading ? 'Logging in…' : 'Log in' }}
      </button>
    </form>
    <p class="guest">
      No account? <RouterLink :to="{ name: 'checkout' }">Check out as a guest</RouterLink>
    </p>
  </main>
</template>

<style scoped>
.login {
  max-width: 440px;
}
form {
  display: grid;
  gap: 16px;
}
.guest {
  margin-top: 20px;
  text-align: center;
}
.guest a {
  color: var(--accent-dark);
}
</style>
