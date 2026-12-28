<script setup>
import { logout, session } from '@/utils/session'
</script>

<template>
  <header class="site-header">
    <nav>
      <RouterLink :to="{ name: 'checkout' }">Checkout</RouterLink>
      <RouterLink :to="{ name: 'cart' }">Cart</RouterLink>
      <RouterLink v-if="session" :to="{ name: 'order-history' }">My orders</RouterLink>
    </nav>
    <div v-if="session" class="user">
      <span>Hi, {{ session.name }}</span>
      <button type="button" @click="logout">Log out</button>
    </div>
    <RouterLink v-else :to="{ name: 'login' }">Log in</RouterLink>
  </header>

  <!-- The router puts the current page here -->
  <RouterView />
</template>

<style scoped>
.site-header {
  display: flex;
  flex-wrap: wrap; /* two lines on a phone */
  align-items: center;
  justify-content: space-between;
  gap: 0 16px;
  max-width: 1040px;
  min-height: 60px;
  margin: 0 auto;
  padding: 0 20px;
}
nav {
  display: flex;
  flex: none;
  gap: 20px;
}
.user {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}
.user span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
a,
button {
  flex: none;
  padding: 10px 0;
  border: 0;
  background: none;
  color: var(--accent-dark);
  text-decoration: none;
  cursor: pointer;
}
a:hover,
button:hover {
  text-decoration: underline;
}
</style>
