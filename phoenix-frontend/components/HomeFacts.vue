<!--
  HomeFacts
  ---------
  The strip of short selling points directly under the home page hero.

  HOW TO EDIT
  - Text or icon of a point:  edit the `facts` list below.
  - Add / remove a point:      add or delete one line in `facts`. Layout adapts automatically
                               (an odd last item on phones spans the full width).
  - Icons:                     any Heroicons name, e.g. "heroicons:truck".
                               Browse them at https://icones.js.org/collection/heroicons
  - Colours, spacing, layout:  assets/css/forge.css, section "Home facts strip".

  Keep the wording true: these points mirror the owner-confirmed terms in utils/purchaseTerms.js.
-->
<script setup>
const facts = [
  { icon: "heroicons:fire", label: "Made to order" },
  { icon: "heroicons:wrench-screwdriver", label: "Fitted in Accrington" },
  { icon: "heroicons:check-badge", label: "Fitting included" },
  { icon: "heroicons:clock", label: "About 4 weeks lead time" },
  { icon: "heroicons:receipt-percent", label: "No VAT added" },
];
</script>

<template>
  <section class="facts" aria-label="How Phoenix Vanz works">
    <ul class="wrap facts__list">
      <li v-for="fact in facts" :key="fact.label" class="facts__item">
        <Icon :name="fact.icon" class="facts__icon" aria-hidden="true" />
        <span class="facts__label">{{ fact.label }}</span>
      </li>
    </ul>
  </section>
</template>
