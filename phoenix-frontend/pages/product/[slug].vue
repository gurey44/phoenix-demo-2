<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import "swiper/css/navigation";

import ProductOptions from "@/components/ProductOptions.vue";
import logoUrl from "~/assets/images/logo.png";
import { logCartFailure } from "~/utils/cartClient";
import { runProductRecovery } from "~/utils/productRecovery";

const route = useRoute();
const slug = computed(() => String(route.params.slug || ""));

const {
  data: productPayload,
  error: productError,
  status,
  refresh,
} = await useFetch(() => `/api/products/${encodeURIComponent(slug.value)}`, {
  key: `product-${slug.value}`,
  default: () => null,
});

const product = computed(() => {
  const raw = productPayload.value;
  if (!raw || typeof raw !== "object" || raw.error) return null;

  const images = Array.isArray(raw.productimage_set)
    ? raw.productimage_set.map((item) => item?.image).filter(Boolean)
    : [];

  return {
    ...raw,
    images,
  };
});

const selectedImage = ref(null);
const optionState = ref({
  selections: {},
  optionIds: [],
  missingRequiredGroupIds: [],
  isValid: true,
});
const showOptionErrors = ref(false);
const hasReceivedOptionState = ref(false);
const activeTab = ref("description");
const galleryOpen = ref(false);
const isAddingToCart = ref(false);
const recoveryFeedback = ref("");

const {
  access,
  pending,
  addToCart: addToCartComposable,
  recoverBasket,
} = useCart();
const toast = useToast();

const penceFromDecimalString = (value) => {
  const text = String(value ?? "").trim();
  const match = text.match(/^([0-9]+)(?:\.([0-9]{1,2}))?$/);
  if (!match) return 0;

  const pounds = Number.parseInt(match[1], 10);
  const fraction = (match[2] || "").padEnd(2, "0");
  const pence = Number.parseInt(fraction, 10);
  if (!Number.isInteger(pounds) || !Number.isInteger(pence)) return 0;

  return pounds * 100 + pence;
};

const formatPence = (pence) => {
  const safe = Number.isInteger(pence) && pence > 0 ? pence : 0;
  const pounds = Math.trunc(safe / 100);
  const remainder = safe % 100;
  const fraction = remainder < 10 ? `0${remainder}` : String(remainder);
  return `${pounds}.${fraction}`;
};

const optionAdjustmentPence = (option) => {
  const raw = option?.price_adjustment ?? option?.price ?? "0.00";
  const pence = penceFromDecimalString(raw);
  return pence > 0 ? pence : 0;
};

const optionGroups = computed(() =>
  Array.isArray(product.value?.option_groups) ? product.value.option_groups : [],
);

const hasRequiredGroups = computed(() =>
  optionGroups.value.some((group) => group?.required),
);

const selectedOptionIds = computed(() => {
  const ids = [];
  const seen = new Set();

  for (const id of optionState.value.optionIds || []) {
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }

  return ids;
});

const optionsValid = computed(() => {
  if (!optionGroups.value.length) return true;
  if (!hasReceivedOptionState.value) return false;
  return optionState.value.isValid === true;
});

const basePricePence = computed(() =>
  penceFromDecimalString(product.value?.price ?? "0.00"),
);

const findOptionById = (optionId) => {
  for (const group of optionGroups.value) {
    const options = Array.isArray(group?.options) ? group.options : [];
    for (const option of options) {
      if (Number(option?.id) === optionId) return option;
    }
  }
  return null;
};

const selectedOptionsPence = computed(() => {
  let total = 0;
  for (const id of selectedOptionIds.value) {
    total += optionAdjustmentPence(findOptionById(id));
  }
  return total;
});

const configuredPricePence = computed(
  () => basePricePence.value + selectedOptionsPence.value,
);

const formattedBasePrice = computed(() => formatPence(basePricePence.value));
const formattedSelectedOptionsPrice = computed(() => {
  const pence = selectedOptionsPence.value;
  return pence > 0 ? `+£${formatPence(pence)}` : `£${formatPence(0)}`;
});
const formattedConfiguredPrice = computed(() =>
  formatPence(configuredPricePence.value),
);

const optionPicker = ref(null);
const addToCartHintId = "product-add-to-cart-hint";
const addToCartBusy = computed(() => isAddingToCart.value === "loading");
const addToCartAriaDisabled = computed(
  () => !addToCartBusy.value && !optionsValid.value,
);

const onOptionStateUpdate = (state) => {
  hasReceivedOptionState.value = true;
  optionState.value = {
    selections: state?.selections && typeof state.selections === "object"
      ? state.selections
      : {},
    optionIds: Array.isArray(state?.optionIds) ? state.optionIds : [],
    missingRequiredGroupIds: Array.isArray(state?.missingRequiredGroupIds)
      ? state.missingRequiredGroupIds
      : [],
    isValid: state?.isValid !== false,
  };
};

const cartErrorMessage = (error) =>
  error?.customerMessage || "We could not confirm the latest basket update. Check your basket before trying the change again.";

watch(
  () => product.value?.images,
  (images) => {
    selectedImage.value = Array.isArray(images) && images.length ? images[0] : null;
  },
  { immediate: true },
);

const handleKeydown = (event) => {
  if (!galleryOpen.value) return;
  if (event.key === "Escape") closeGallery();
  if (event.key === "ArrowRight") nextImage();
  if (event.key === "ArrowLeft") previousImage();
};

const openGallery = () => {
  if (!product.value?.images?.length || !import.meta.client) return;
  galleryOpen.value = true;
  document.body.style.overflow = "hidden";
  document.addEventListener("keydown", handleKeydown);
};

const closeGallery = () => {
  galleryOpen.value = false;
  if (!import.meta.client) return;
  document.body.style.overflow = "";
  document.removeEventListener("keydown", handleKeydown);
};

const nextImage = () => {
  const images = product.value?.images || [];
  if (!images.length) return;
  const currentIndex = images.indexOf(selectedImage.value || images[0]);
  selectedImage.value = images[(currentIndex + 1) % images.length];
};

const previousImage = () => {
  const images = product.value?.images || [];
  if (!images.length) return;
  const currentIndex = images.indexOf(selectedImage.value || images[0]);
  selectedImage.value = images[(currentIndex - 1 + images.length) % images.length];
};

watch(
  () => [product.value?.id, slug.value],
  () => {
    showOptionErrors.value = false;
    hasReceivedOptionState.value = false;
    if (!optionGroups.value.length) {
      hasReceivedOptionState.value = true;
      optionState.value = {
        selections: {},
        optionIds: [],
        missingRequiredGroupIds: [],
        isValid: true,
      };
    }
  },
);

const recoverFromNotice = async () => {
  await runProductRecovery({
    recover: () => recoverBasket(),
    feedback: recoveryFeedback,
  });
};

const addToCart = async () => {
  if (!product.value || addToCartBusy.value) return;

  if (!optionsValid.value) {
    showOptionErrors.value = true;
    await nextTick();
    optionPicker.value?.focusFirstInvalidGroup?.();
    return;
  }

  isAddingToCart.value = "loading";
  try {
    const result = await addToCartComposable(product.value.id, 1, selectedOptionIds.value);
    if (result?.ok !== true) {
      isAddingToCart.value = false;
      return;
    }
    isAddingToCart.value = "added";
    toast.success(`${product.value.name} added to your cart.`);
    window.setTimeout(() => {
      isAddingToCart.value = false;
    }, 1800);
  } catch (error) {
    logCartFailure("cart-add", error);
    toast.error(cartErrorMessage(error));
    isAddingToCart.value = false;
  }
};

onBeforeUnmount(closeGallery);

useHead(() => ({
  title: product.value?.name || "Product",
  meta: product.value?.description
    ? [{ name: "description", content: product.value.description.slice(0, 155) }]
    : [],
}));
</script>

<template>
  <div class="page">
    <div class="wrap">
      <div v-if="status === 'pending'" class="state" aria-live="polite">
        <Icon name="svg-spinners:ring-resize" />
        <p>Loading product…</p>
      </div>

      <div v-else-if="productError || !product" class="state">
        <h1 class="display h2 text-[color:var(--ink)]">Product unavailable</h1>
        <p>We could not load this product from the catalogue.</p>
        <button type="button" class="btn btn--primary" @click="refresh">
          Try again
        </button>
      </div>

      <template v-else>
        <ol class="crumbs" aria-label="Breadcrumb">
          <li><NuxtLink to="/">Home</NuxtLink></li>
          <li><NuxtLink to="/#products">Products</NuxtLink></li>
          <li aria-current="page">{{ product.name }}</li>
        </ol>

        <div class="pdp mt-3">
          <div class="gallery">
            <div class="gallery__main">
              <button
                type="button"
                class="gallery__open"
                :aria-label="`Open ${product.name} photos full screen`"
                :disabled="!product.images.length"
                @click="openGallery"
              >
                <img
                  :src="selectedImage || product.images[0] || logoUrl"
                  :alt="product.name"
                  width="1200"
                  height="900"
                  fetchpriority="high"
                />
              </button>
              <template v-if="product.images.length > 1">
                <button
                  type="button"
                  class="gallery__nav gallery__nav--prev"
                  aria-label="Previous photo"
                  @click="previousImage"
                >
                  <Icon name="heroicons:chevron-left" />
                </button>
                <button
                  type="button"
                  class="gallery__nav gallery__nav--next"
                  aria-label="Next photo"
                  @click="nextImage"
                >
                  <Icon name="heroicons:chevron-right" />
                </button>
                <span class="gallery__count" aria-live="polite">
                  {{ Math.max(product.images.indexOf(selectedImage || product.images[0]), 0) + 1 }}
                  / {{ product.images.length }}
                </span>
              </template>
            </div>

            <Swiper
              v-if="product.images.length > 1"
              :modules="[Navigation]"
              slides-per-view="auto"
              :space-between="8"
              navigation
              class="thumbs"
            >
              <SwiperSlide
                v-for="(image, index) in product.images"
                :key="image"
              >
                <button
                  type="button"
                  :aria-label="`Show photo ${index + 1}`"
                  :aria-current="selectedImage === image ? 'true' : 'false'"
                  @click="selectedImage = image"
                >
                  <img
                    :src="image"
                    alt=""
                    width="88"
                    height="88"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              </SwiperSlide>
            </Swiper>
          </div>

          <div class="buy">
            <div class="grid gap-3">
              <p class="eyebrow">Made to order · Fitted in Accrington</p>
              <h1 class="display buy__name">{{ product.name }}</h1>
              <p class="buy__lede line-clamp-4">
                {{ product.shortDescription || product.description }}
              </p>
            </div>

            <ProductOptions
              v-if="optionGroups.length"
              ref="optionPicker"
              :product-id="product.id"
              :option-groups="optionGroups"
              :report-errors="showOptionErrors"
              @update:state="onOptionStateUpdate"
            />

            <div class="total">
              <div class="total__row">
                <span>Base price</span>
                <span>£{{ formattedBasePrice }}</span>
              </div>
              <div class="total__row">
                <span>Selected options</span>
                <span>{{ formattedSelectedOptionsPrice }}</span>
              </div>
              <div class="total__sum" aria-live="polite">
                <span class="total__label">Estimated configured price</span>
                <span class="total__value">£{{ formattedConfiguredPrice }}</span>
              </div>
              <p class="total__fine">
                This is an estimate. Your cart will show the confirmed price from
                Phoenix Vanz.
              </p>
            </div>

            <PurchaseTerms />

            <p
              v-if="hasRequiredGroups"
              :id="addToCartHintId"
              class="text-sm text-[color:var(--ink-3)]"
            >
              Choose an option for every required group before adding this product.
            </p>

            <CartSessionNotice
              :access="access === 'ready' || access === 'loading' ? '' : access"
              :pending="pending"
              :feedback="recoveryFeedback"
              @action="recoverFromNotice"
            />

            <button
              type="button"
              class="btn btn--primary btn--lg btn--block"
              :disabled="addToCartBusy"
              :aria-disabled="addToCartAriaDisabled ? 'true' : undefined"
              :aria-describedby="hasRequiredGroups ? addToCartHintId : undefined"
              @click="addToCart"
            >
              <span v-if="isAddingToCart === 'loading'">Adding…</span>
              <span v-else-if="isAddingToCart === 'added'">Added</span>
              <span v-else>Add to Cart</span>
              <Icon
                :name="isAddingToCart === 'added' ? 'heroicons:check' : 'heroicons:shopping-bag'"
                aria-hidden="true"
              />
            </button>

            <div class="grid gap-4 border-t border-[color:var(--line)] pt-6">
              <div class="tabs" role="tablist" aria-label="Product details">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeTab === 'description' ? 'true' : 'false'"
                  @click="activeTab = 'description'"
                >
                  Description
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeTab === 'specs' ? 'true' : 'false'"
                  @click="activeTab = 'specs'"
                >
                  Specifications
                </button>
              </div>

              <div class="tab-body" role="tabpanel">
                <p v-if="activeTab === 'description'">
                  {{ product.description }}
                </p>
                <p v-else-if="product.specs">{{ product.specs }}</p>
                <p v-else>No specifications available.</p>
              </div>
            </div>

            <p class="text-sm text-[color:var(--ink-3)]">
              Not sure what fits your van?
              <NuxtLink to="/contact" class="font-semibold text-[color:var(--accent-2)] underline">
                Ask the workshop
              </NuxtLink>
              or call <a href="tel:+447802737739" class="font-semibold text-[color:var(--ink)]">07802 737739</a>.
            </p>
          </div>
        </div>
      </template>
    </div>

    <Teleport to="body">
      <div
        v-if="galleryOpen && product"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="`${product.name} image gallery`"
        @click.self="closeGallery"
      >
        <button
          type="button"
          class="icon-btn lightbox__close"
          aria-label="Close gallery"
          @click="closeGallery"
        >
          <Icon name="heroicons:x-mark" class="h-5 w-5" />
        </button>

        <button
          v-if="product.images.length > 1"
          type="button"
          class="icon-btn lightbox__prev"
          aria-label="Previous image"
          @click.stop="previousImage"
        >
          <Icon name="heroicons:chevron-left" class="h-5 w-5" />
        </button>

        <img
          :src="selectedImage || product.images[0]"
          :alt="product.name"
        />

        <button
          v-if="product.images.length > 1"
          type="button"
          class="icon-btn lightbox__next"
          aria-label="Next image"
          @click.stop="nextImage"
        >
          <Icon name="heroicons:chevron-right" class="h-5 w-5" />
        </button>
      </div>
    </Teleport>
  </div>
</template>
