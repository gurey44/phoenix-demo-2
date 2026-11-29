<script setup>
import { computed } from "vue";
import { asArray } from "~/utils/apiData";
import { PURCHASE_TERMS } from "~/utils/purchaseTerms";

// Presentation only: reads the categories Navbar.vue already fetched (same key). No extra request.
// The list renders client-side (<ClientOnly>): during SSR the footer can render before the navbar's
// fetch resolves, which caused a hydration mismatch. The same links are server-rendered in the navbar.
const { data: categoryPayload } = useNuxtData("navigation-product-categories");
const categories = computed(() => asArray(categoryPayload.value, ["categories"]));
const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="site-footer__grid">
        <div class="grid content-start gap-4">
          <NuxtLink to="/" class="wordmark" aria-label="Phoenix Vanz home">
            <PhoenixMark class="h-9 w-9 text-[color:var(--accent)]" />
            <span class="wordmark__text">Phoenix <span>Vanz</span></span>
          </NuxtLink>
          <p class="muted max-w-[36ch]">
            Bespoke campervan roof racks, ladders, carriers and fabrication,
            designed and fitted by Phoenix Vanz in Lancashire.
          </p>
        </div>
        <div>
          <h2>The range</h2>
          <ClientOnly>
            <ul>
              <li v-for="category in categories" :key="category.id || category.slug">
                <NuxtLink :to="`/shop/${category.slug}`">{{ category.name }}</NuxtLink>
              </li>
            </ul>
          </ClientOnly>
        </div>
        <div>
          <h2>Workshop</h2>
          <ul>
            <li>Unit 10, Fairfield Business Park</li>
            <li>Fairfield Street, Accrington BB5 0LG</li>
            <li><a href="tel:+447802737739">07802 737739</a></li>
            <li><a href="mailto:sales@phoenixvanz.com">sales@phoenixvanz.com</a></li>
          </ul>
        </div>
        <div>
          <h2>Phoenix Vanz</h2>
          <ul>
            <li><NuxtLink to="/about">About us</NuxtLink></li>
            <li><NuxtLink to="/contact">Contact</NuxtLink></li>
            <li><NuxtLink to="/cart">Your basket</NuxtLink></li>
            <li><a href="https://www.instagram.com/phoenix_vanz/" rel="noopener noreferrer" target="_blank">Instagram</a></li>
          </ul>
        </div>
      </div>
      <div class="site-footer__note">
        <span>&copy; {{ year }} Phoenix Vanz. All rights reserved.</span>
        <span>{{ PURCHASE_TERMS.included }}</span>
      </div>
    </div>
  </footer>
</template>
