<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import logoUrl from "~/assets/images/logo.png";
import { asArray } from "~/utils/apiData";
import { orderHistoryLost } from "~/utils/orderClient";

const route = useRoute();
const isOpen = ref(false);
const isProductDropdownOpen = ref(false);
const isProductMobileOpen = ref(false);
const productCloseTimeout = ref(null);
const mobileMenuToggle = ref(null);
const mobileFirstLink = ref(null);

const { access, cartItemCount, loadCart } = useCart();
const { showSavedOrders, restore } = useOrderHistory();
const cartAccessibleLabel = computed(() => {
  const count = Number(cartItemCount.value || 0);
  return `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`;
});
const shopAriaCurrent = computed(() => {
  if (route.path === "/shop") return "page";
  if (
    route.path.startsWith("/shop/")
    || route.path.startsWith("/product/")
  ) {
    return "location";
  }
  return undefined;
});

const currentPage = (path) =>
  route.path === path ? "page" : undefined;

const {
  data: categoryPayload,
  error: categoryError,
  refresh: refreshCategories,
} = await useFetch("/api/categories", {
  key: "navigation-product-categories",
  query: { type: "product" },
  default: () => [],
});

const productCategories = computed(() =>
  asArray(categoryPayload.value, ["categories"]),
);

onMounted(async () => {
  try {
    await loadCart();
  } catch (error) {
    console.error("Navigation cart load failed:", error);
  }
  if (orderHistoryLost(access.value)) return;
  try {
    await restore();
  } catch (error) {
    console.error("Navigation order history failed:", error);
  }
});

const setCloseTimeout = () => {
  clearTimeout(productCloseTimeout.value);
  productCloseTimeout.value = window.setTimeout(() => {
    isProductDropdownOpen.value = false;
  }, 200);
};

const cancelCloseTimeout = () => {
  clearTimeout(productCloseTimeout.value);
};

const openMobileMenu = async () => {
  isOpen.value = true;
  await nextTick();
  mobileFirstLink.value?.$el?.focus?.();
};

const closeMobileMenu = ({ returnFocus = false } = {}) => {
  isOpen.value = false;
  isProductMobileOpen.value = false;
  if (returnFocus) {
    nextTick(() => mobileMenuToggle.value?.focus?.());
  }
};

const toggleMobileMenu = () => {
  if (isOpen.value) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
};

const handleMobileEscape = () => {
  closeMobileMenu({ returnFocus: true });
};

watch(isOpen, (value) => {
  if (!import.meta.client) return;
  document.body.style.overflow = value ? "hidden" : "";
});

onBeforeUnmount(() => {
  clearTimeout(productCloseTimeout.value);
  if (import.meta.client) document.body.style.overflow = "";
});
</script>

<template>
  <nav class="site-header" aria-label="Main navigation">
    <div class="wrap site-header__row">
      <NuxtLink
        to="/"
        class="wordmark"
        aria-label="Phoenix Vanz home"
        :aria-current="currentPage('/')"
      >
        <PhoenixMark class="h-9 w-9 text-[color:var(--accent)]" />
        <span class="wordmark__text">Phoenix <span>Vanz</span></span>
      </NuxtLink>

      <ul class="nav">
        <li class="relative">
          <button
            type="button"
            class="nav__link"
            :aria-expanded="isProductDropdownOpen"
            :aria-current="shopAriaCurrent"
            @focus="isProductDropdownOpen = true"
            @mouseover="isProductDropdownOpen = true; cancelCloseTimeout()"
            @mouseleave="setCloseTimeout"
          >
            Shop by Product
            <Icon name="heroicons:chevron-down" />
          </button>

          <ul
            v-show="isProductDropdownOpen"
            class="dropdown"
            @mouseover="cancelCloseTimeout"
            @mouseleave="setCloseTimeout"
          >
            <li v-for="category in productCategories" :key="category.id">
              <NuxtLink
                :to="`/shop/${category.slug}`"
                :aria-current="currentPage(`/shop/${category.slug}`)"
                @click="isProductDropdownOpen = false"
              >
                {{ category.name }}
              </NuxtLink>
            </li>
            <li
              v-if="!productCategories.length && !categoryError"
              class="dropdown__note"
            >
              No product categories available
            </li>
            <li v-if="categoryError" class="dropdown__note">
              <button type="button" @click="refreshCategories">
                Menu unavailable — retry
              </button>
            </li>
          </ul>
        </li>

        <li>
          <NuxtLink to="/about" class="nav__link" :aria-current="currentPage('/about')">
            About
          </NuxtLink>
        </li>
        <li v-if="showSavedOrders">
          <NuxtLink
            to="/orders"
            class="nav__link"
            :aria-current="currentPage('/orders')"
          >
            Your orders
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/contact"
            class="nav__link"
            :aria-current="currentPage('/contact')"
          >
            Contact
          </NuxtLink>
        </li>
        <li>
          <a href="tel:+447802737739" class="nav__link nav__tel">07802 737739</a>
        </li>
        <li class="ml-2">
          <NuxtLink
            to="/cart"
            class="cart-btn"
            :aria-label="cartAccessibleLabel"
            :aria-current="currentPage('/cart')"
          >
            <Icon name="heroicons:shopping-bag" />
            <span
              v-if="cartItemCount"
              class="cart-btn__count"
              aria-hidden="true"
            >
              {{ cartItemCount }}
            </span>
          </NuxtLink>
        </li>
      </ul>

      <NuxtLink
        to="/cart"
        class="cart-btn cart-btn--mobile ml-auto"
        :aria-label="cartAccessibleLabel"
        :aria-current="currentPage('/cart')"
      >
        <Icon name="heroicons:shopping-bag" />
        <span v-if="cartItemCount" class="cart-btn__count" aria-hidden="true">
          {{ cartItemCount }}
        </span>
      </NuxtLink>

      <button
        ref="mobileMenuToggle"
        type="button"
        class="menu-btn !ml-0"
        :aria-expanded="isOpen"
        aria-controls="mobile-menu"
        :aria-label="isOpen ? 'Close menu' : 'Open menu'"
        @click="toggleMobileMenu"
      >
        <span :style="{ top: isOpen ? '21px' : '15px', transform: isOpen ? 'rotate(45deg)' : 'none' }" />
        <span :style="{ top: '21px', opacity: isOpen ? 0 : 1 }" />
        <span :style="{ top: isOpen ? '21px' : '27px', transform: isOpen ? 'rotate(-45deg)' : 'none' }" />
      </button>

      <Transition name="slide">
        <div
          v-if="isOpen"
          id="mobile-menu"
          class="mobile-sheet"
          @click.self="closeMobileMenu()"
        >
          <div class="mobile-sheet__panel" @keydown.esc="handleMobileEscape">
            <div>
              <button
                type="button"
                class="mobile-sheet__link"
                :aria-expanded="isProductMobileOpen"
                :aria-current="shopAriaCurrent"
                @click="isProductMobileOpen = !isProductMobileOpen"
              >
                Shop by Product
                <Icon
                  name="heroicons:chevron-down"
                  class="h-5 w-5 text-[color:var(--accent)] transition-transform"
                  :class="{ 'rotate-180': isProductMobileOpen }"
                />
              </button>

              <Transition name="fade">
                <ul v-if="isProductMobileOpen" class="mobile-sheet__sub">
                  <li v-for="category in productCategories" :key="category.id">
                    <NuxtLink
                      :to="`/shop/${category.slug}`"
                      :aria-current="currentPage(`/shop/${category.slug}`)"
                      @click="closeMobileMenu()"
                    >
                      {{ category.name }}
                    </NuxtLink>
                  </li>
                  <li v-if="!productCategories.length" class="px-2 text-sm text-[color:var(--ink-3)]">
                    No categories available
                  </li>
                </ul>
              </Transition>
            </div>

            <NuxtLink
              ref="mobileFirstLink"
              to="/contact"
              class="mobile-sheet__link"
              :aria-current="currentPage('/contact')"
              @click="closeMobileMenu()"
            >
              Contact
            </NuxtLink>

            <NuxtLink
              to="/about"
              class="mobile-sheet__link"
              :aria-current="currentPage('/about')"
              @click="closeMobileMenu()"
            >
              About
            </NuxtLink>

            <NuxtLink
              v-if="showSavedOrders"
              to="/orders"
              class="mobile-sheet__link"
              :aria-current="currentPage('/orders')"
              @click="closeMobileMenu()"
            >
              Your orders
            </NuxtLink>

            <NuxtLink
              to="/cart"
              class="mobile-sheet__link"
              :aria-label="cartAccessibleLabel"
              :aria-current="currentPage('/cart')"
              @click="closeMobileMenu()"
            >
              Cart ({{ cartItemCount }})
            </NuxtLink>

            <div class="mobile-sheet__foot">
              <span>Workshop in Accrington, Lancashire</span>
              <a href="tel:+447802737739">07802 737739</a>
              <a href="mailto:sales@phoenixvanz.com">sales@phoenixvanz.com</a>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </nav>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: opacity 0.3s ease;
}
.slide-enter-active .mobile-sheet__panel,
.slide-leave-active .mobile-sheet__panel {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
}
.slide-enter-from .mobile-sheet__panel,
.slide-leave-to .mobile-sheet__panel {
  transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

</style>
