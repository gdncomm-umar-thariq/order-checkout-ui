<script setup>
// The − 2 + control. Use it with v-model or with :model-value and @update:model-value.
const MAX_QUANTITY = 10

defineProps({ disabled: Boolean })
const quantity = defineModel({ type: Number, required: true })
</script>

<template>
  <div class="stepper" role="group" aria-label="Quantity">
    <button
      type="button"
      aria-label="Decrease quantity"
      :disabled="disabled || quantity <= 1"
      @click="quantity--"
    >
      −
    </button>
    <span aria-live="polite">{{ quantity }}</span>
    <button
      type="button"
      aria-label="Increase quantity"
      :disabled="disabled || quantity >= MAX_QUANTITY"
      @click="quantity++"
    >
      +
    </button>
  </div>
</template>

<style scoped>
.stepper {
  display: flex;
  align-items: center;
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
</style>
