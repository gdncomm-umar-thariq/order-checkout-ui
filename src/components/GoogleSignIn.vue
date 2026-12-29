<script setup>
import { onMounted, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loginWithGoogle } from '@/api/auth'
import { loadGoogle } from '@/utils/googleScript'
import { afterLogin } from '@/utils/redirect'

const route = useRoute()
const router = useRouter()

const button = useTemplateRef('button') // the empty box where Google draws its button
const error = ref('')

onMounted(async () => {
  try {
    const google = await loadGoogle()
    google.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: signIn,
    })
    if (button.value) google.renderButton(button.value, { theme: 'outline', size: 'large' })
  } catch {
    error.value = "Google sign-in isn't available right now."
  }
})

/** Google calls this after the user picks an account. credential is Google's token. */
async function signIn({ credential }) {
  error.value = ''
  try {
    await loginWithGoogle(credential)
    router.push(afterLogin(route))
  } catch (e) {
    if (!e.status) error.value = "We can't reach the server. Please try again."
    else if (e.status === 409) error.value = 'This email already has an account. Log in with your password.'
    else error.value = 'Google sign-in failed. Please try again.'
  }
}
</script>

<template>
  <div class="google">
    <p class="or muted">or</p>
    <div ref="button" class="google-button"></div>
    <p v-if="error" class="alert" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.google {
  display: grid;
  gap: 16px;
}
.or {
  text-align: center;
}
.google-button {
  display: flex;
  justify-content: center;
  min-height: 44px; /* keeps the page from jumping when the button appears */
}
</style>
