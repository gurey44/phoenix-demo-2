<script setup>
import { computed } from "vue";
import logoUrl from "~/assets/images/logo.png";
import { asArray } from "~/utils/apiData";

const {
  data: accessoryPayload,
  error,
  refresh,
  status,
} = await useFetch("/api/accessories", {
  key: "home-product-categories",
  query: { type: "product" },
  default: () => [],
});

const accessories = computed(() =>
  asArray(accessoryPayload.value, ["categories"]),
);
</script>

<template>
  <section class="section" aria-labelledby="range-title">
    <div class="wrap">
      <div class="head head--split">
        <h2 id="range-title" class="display h2">Products we create</h2>
        <p class="lede">
          Every piece is made to order for your van in our workshop, then fitted
          by the people who made it. Prices include fitting.
        </p>
      </div>

      <div v-if="accessories.length" class="range">
        <NuxtLink
          v-for="item in accessories"
          :key="item.id || item.slug"
          :to="`/shop/${item.slug}`"
          class="range__row"
        >
          <span class="range__thumb">
            <img
              :src="item.thumbnail_image || logoUrl"
              alt=""
              width="168"
              height="126"
              loading="lazy"
              decoding="async"
            />
          </span>
          <span class="display range__name">{{ item.name }}</span>
          <span class="range__blurb">{{ item.description }}</span>
          <span class="range__go" aria-hidden="true">
            <Icon name="heroicons:arrow-right" />
          </span>
        </NuxtLink>
      </div>

      <p v-else-if="status === 'pending'" class="state">
        Loading products…
      </p>

      <div v-else-if="error" class="state">
        <p>Product categories are temporarily unavailable.</p>
        <button type="button" class="btn btn--ghost" @click="refresh">
          Try again
        </button>
      </div>

      <p v-else class="state">
        Product categories will appear here once added in Django admin.
      </p>
    </div>
  </section>
</template>
