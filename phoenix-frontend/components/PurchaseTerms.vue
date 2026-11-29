<template>
  <div class="terms">
    <p class="terms__heading">{{ PURCHASE_TERMS.heading }}</p>
    <p>{{ PURCHASE_TERMS.included }}</p>
    <p>{{ PURCHASE_TERMS.leadTime }}</p>
  </div>
</template>

<script setup>
import { PURCHASE_TERMS } from "~/utils/purchaseTerms";
</script>
