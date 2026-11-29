<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import logoUrl from "~/assets/images/logo.png";

const route = useRoute();
const slug = computed(() => String(route.params.slug || ""));

const {
  data: category,
  error,
  status,
  refresh,
} = await useFetch(() => `/api/category/${encodeURIComponent(slug.value)}`, {
  key: `category-${slug.value}`,
  default: () => null,
});

const products = computed(() =>
  Array.isArray(category.value?.products) ? category.value.products : [],
);

useHead(() => ({
  title: category.value?.name || "Products",
  meta: category.value?.description
    ? [{ name: "description", content: category.value.description.slice(0, 155) }]
    : [],
}));
</script>

<template>
  <div class="page">
    <div class="wrap">
      <ol class="crumbs" aria-label="Breadcrumb">
        <li><NuxtLink to="/">Home</NuxtLink></li>
        <li><NuxtLink to="/#products">Products</NuxtLink></li>
        <li v-if="category?.name" aria-current="page">{{ category.name }}</li>
      </ol>

      <div v-if="status === 'pending'" class="state" aria-live="polite">
        <Icon name="svg-spinners:ring-resize" />
        <p>Loading products…</p>
      </div>

      <div v-else-if="error || !category" class="state">
        <h1 class="display h2 text-[color:var(--ink)]">Category unavailable</h1>
        <p>We could not load this product category.</p>
        <button type="button" class="btn btn--primary" @click="refresh">
          Try again
        </button>
      </div>

      <template v-else>
        <header class="cat-hero mt-3" :class="{ 'cat-hero--plain': !category.header_image }">
          <img
            v-if="category.header_image"
            :src="category.header_image"
            :alt="category.name"
            fetchpriority="high"
          />
          <p class="eyebrow !mt-0">Made to order · Fitted in Accrington</p>
          <h1 class="display h1 mt-3">{{ category.name }}</h1>
          <p v-if="category.description">{{ category.description }}</p>
        </header>

        <div class="mt-10 flex flex-wrap items-end justify-between gap-4">
          <p class="muted">
            {{ products.length }} {{ products.length === 1 ? "product" : "products" }} · prices include fitting
          </p>
        </div>

        <div v-if="products.length" class="tiles tiles--3 mt-6">
          <NuxtLink
            v-for="product in products"
            :key="product.id"
            :to="`/product/${product.slug}`"
            class="tile"
          >
            <div class="tile__img">
              <img
                :src="product.thumbnail || logoUrl"
                :alt="product.name"
                width="600"
                height="450"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="tile__body">
              <div class="tile__top">
                <h2 class="display tile__name">{{ product.name }}</h2>
                <p class="tile__price">
                  <small>fitted, from</small>
                  £{{ product.price }}
                </p>
              </div>
              <p class="tile__desc">{{ product.description }}</p>
            </div>
          </NuxtLink>
        </div>

        <p v-else class="state">
          No products have been added to this category yet.
        </p>
      </template>
    </div>
  </div>
</template>
