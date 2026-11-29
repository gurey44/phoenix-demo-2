<script setup>
import { computed, onMounted, ref } from "vue";
import logoUrl from "~/assets/images/logo.png";
import { LAST_CONFIRMED_LABEL, logCartFailure } from "~/utils/cartClient";
import { runProductRecovery } from "~/utils/productRecovery";

useHead({
  title: "Your basket | Phoenix Vanz",
  meta: [
    {
      name: "description",
      content: "Review the products in your Phoenix Vanz basket.",
    },
  ],
});

const {
  access,
  pending,
  cartItems,
  cartTotal,
  cartError,
  isCartLoading,
  isCartMutating,
  isItemPending,
  loadCart,
  recoverBasket,
  adjustQuantity,
  updateCartItem,
  removeFromCart,
} = useCart();
const { showSavedOrders } = useOrderHistory();
const toast = useToast();
const recoveryFeedback = ref("");
const config = useRuntimeConfig();
const orderSubmissionEnabled = computed(() =>
  config.public.orderSubmissionEnabled === true ||
  String(config.public.orderSubmissionEnabled).toLowerCase() === "true",
);

onMounted(async () => {
  try {
    await loadCart();
  } catch (error) {
    logCartFailure("cart-read", error);
    if (error?.cartCode === "CART_LOCKS_UNAVAILABLE") return;
    toast.error(error?.customerMessage || "Your cart could not be loaded. Please refresh and try again.");
  }
});

const recoverFromNotice = async () => {
  await runProductRecovery({
    recover: () => recoverBasket(),
    feedback: recoveryFeedback,
  });
};

const reportCartFailure = (operation, error) => {
  logCartFailure(operation, error);
  toast.error(error?.customerMessage || "We could not confirm the latest basket update. Check your basket before trying the change again.");
};

const changeQuantity = async (item, delta) => {
  if (isItemPending(item.item_id)) return false;
  try {
    const result = await adjustQuantity(item.item_id, delta);
    if (result?.ok !== true) return false;
    toast.success(delta < 0 && result.cart?.items?.every((line) => line.item_id !== item.item_id)
      ? `${item.name} removed from your cart.`
      : "Cart quantity updated.");
    return true;
  } catch (error) {
    reportCartFailure("cart-update", error);
    return false;
  }
};

const updateQuantity = async (item, requestedQuantity) => {
  const quantity = Number.parseInt(String(requestedQuantity), 10);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 999) {
    toast.error("Quantity must be a whole number between 0 and 999.");
    return false;
  }

  if (isItemPending(item.item_id)) return false;

  try {
    const result = await updateCartItem(item.item_id, quantity);
    if (result?.ok !== true) return false;
    if (quantity === 0) toast.success(`${item.name} removed from your cart.`);
    else toast.success("Cart quantity updated.");
    return true;
  } catch (error) {
    reportCartFailure("cart-update", error);
    return false;
  }
};

const handleQuantityInput = async (item, event) => {
  const value = event.target.value;
  const quantity = Number.parseInt(value, 10);

  if (!Number.isInteger(quantity) || quantity < 1) {
    event.target.value = item.quantity;
    toast.error("Quantity must be at least 1.");
    return;
  }

  const updated = await updateQuantity(item, quantity);
  const freshItem = cartItems.value.find(
    (cartItem) => cartItem.item_id === item.item_id,
  );
  event.target.value = updated ? freshItem?.quantity ?? quantity : item.quantity;
};

const removeItem = async (item) => {
  if (isItemPending(item.item_id)) return false;

  try {
    const result = await removeFromCart(item.item_id);
    if (result?.ok !== true) return false;
    toast.success(`${item.name} removed from your cart.`);
    return true;
  } catch (error) {
    reportCartFailure("cart-remove", error);
    return false;
  }
};

const serverMoney = (value) => {
  if (value == null || value === "") return null;
  const text = String(value).trim();
  return /^[0-9]+\.[0-9]{2}$/.test(text) ? text : null;
};

const moneyLabel = (value) => {
  const money = serverMoney(value);
  return money == null ? "Unavailable" : `£${money}`;
};

const optionAdjustmentLabel = (value) => {
  const money = serverMoney(value);
  if (money == null) return "Unavailable";
  return money === "0.00" ? "Included" : `+£${money}`;
};

const selectedOptions = (item) =>
  Array.isArray(item?.selected_options) ? item.selected_options : [];

const configuredUnitPrice = (item) =>
  item?.configured_unit_price ?? item?.price;

const lineTotalLabel = (item) => {
  const money = serverMoney(item?.line_total);
  return money == null ? "Unavailable" : `£${money}`;
};

const cartTotalLabel = computed(() => moneyLabel(cartTotal.value));
</script>

<template>
  <div class="page">
    <div class="wrap">
      <header class="head">
        <p class="eyebrow">Your basket</p>
        <h1 class="display h1">Your Shopping Cart</h1>
      </header>

      <CartSessionNotice
        class="mb-6"
        :access="access"
        :pending="pending"
        :feedback="recoveryFeedback"
        @action="recoverFromNotice"
      />

      <div v-if="isCartLoading" class="state" aria-live="polite">
        <Icon name="svg-spinners:ring-resize" />
        <p>Loading your cart...</p>
      </div>

      <div v-else-if="cartItems.length > 0" class="basket">
        <div class="panel">
          <p v-if="cartError" class="notice notice--error mb-4">
            {{ cartError }}
          </p>

          <p v-if="access === 'temporary'" class="notice notice--warn mb-4 font-semibold">
            {{ LAST_CONFIRMED_LABEL }}
          </p>

          <ul>
            <li
              v-for="item in cartItems"
              :key="item.item_id"
              class="line-item"
              :class="{ 'opacity-60': isItemPending(item.item_id) }"
            >
              <NuxtLink :to="`/product/${item.product_slug}`" class="line-item__img">
                <img
                  :src="item.image || logoUrl"
                  :alt="item.name"
                  width="120"
                  height="120"
                  loading="lazy"
                />
              </NuxtLink>

              <div class="min-w-0">
                <NuxtLink :to="`/product/${item.product_slug}`" class="line-item__name">
                  <h2 class="break-words">{{ item.name }}</h2>
                </NuxtLink>
                <p v-if="item.sku" class="mt-1 break-words text-sm text-[color:var(--ink-3)]">
                  SKU: {{ item.sku }}
                </p>

                <ul v-if="selectedOptions(item).length" class="opt-list">
                  <li
                    v-for="option in selectedOptions(item)"
                    :key="`${item.item_id}-${option.group_id}-${option.option_id}`"
                  >
                    <span class="min-w-0 break-words">
                      {{ option.group_name }}: {{ option.option_name }}
                    </span>
                    <span class="num shrink-0">
                      {{ optionAdjustmentLabel(option.price_adjustment) }}
                    </span>
                  </li>
                </ul>

                <p
                  v-if="item.configuration_valid === false"
                  class="notice notice--warn mt-3"
                  role="alert"
                >
                  This product configuration is no longer valid. Remove the
                  item and configure the product again before ordering.
                </p>

                <dl class="ledger mt-4">
                  <div v-if="serverMoney(item.base_unit_price)">
                    <dt>Base unit price</dt>
                    <dd>{{ moneyLabel(item.base_unit_price) }}</dd>
                  </div>
                  <div v-if="serverMoney(item.options_total)">
                    <dt>Selected options</dt>
                    <dd>{{ moneyLabel(item.options_total) }}</dd>
                  </div>
                  <div v-if="serverMoney(configuredUnitPrice(item))">
                    <dt>Configured unit price</dt>
                    <dd>{{ moneyLabel(configuredUnitPrice(item)) }}</dd>
                  </div>
                  <div>
                    <dt>Quantity</dt>
                    <dd>{{ item.quantity }}</dd>
                  </div>
                  <div class="is-total">
                    <dt>Line total</dt>
                    <dd>{{ lineTotalLabel(item) }}</dd>
                  </div>
                </dl>

                <div class="mt-4 flex flex-wrap items-center gap-3">
                  <span class="text-sm font-semibold text-[color:var(--ink-2)]">
                    Quantity
                  </span>
                  <div class="stepper">
                    <button
                      type="button"
                      class="icon-btn"
                      :disabled="isItemPending(item.item_id) || access !== 'ready'"
                      :aria-label="`Decrease ${item.name} quantity`"
                      @click="changeQuantity(item, -1)"
                    >
                      <Icon name="heroicons:minus" class="h-4 w-4" />
                    </button>
                    <input
                      :value="item.quantity"
                      type="number"
                      min="1"
                      max="999"
                      inputmode="numeric"
                      class="input qty"
                      :disabled="isItemPending(item.item_id) || access !== 'ready'"
                      :aria-label="`${item.name} quantity`"
                      @change="handleQuantityInput(item, $event)"
                    />
                    <button
                      type="button"
                      class="icon-btn"
                      :disabled="isItemPending(item.item_id) || access !== 'ready' || item.quantity >= 999"
                      :aria-label="`Increase ${item.name} quantity`"
                      @click="changeQuantity(item, 1)"
                    >
                      <Icon name="heroicons:plus" class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div class="line-item__aside">
                <p class="line-item__total">
                  {{ lineTotalLabel(item) }}
                </p>
                <button
                  type="button"
                  class="remove-btn"
                  :disabled="isItemPending(item.item_id) || access !== 'ready'"
                  @click="removeItem(item)"
                >
                  {{ isItemPending(item.item_id) ? "Updating..." : "Remove" }}
                </button>
              </div>
            </li>
          </ul>
        </div>

        <aside class="basket__aside">
          <div class="panel grid gap-5">
            <h2 class="display h3">Order Summary</h2>
            <PurchaseTerms />
            <div class="sum">
              <span>Total</span>
              <span>{{ cartTotalLabel }}</span>
            </div>
            <NuxtLink
              v-if="orderSubmissionEnabled"
              to="/checkout"
              class="btn btn--primary btn--lg btn--block"
              :class="{ 'is-disabled': isCartMutating || access !== 'ready' }"
            >
              Continue to order details
            </NuxtLink>
            <NuxtLink
              v-else
              to="/contact"
              class="btn btn--primary btn--lg btn--block"
            >
              Contact us to order
            </NuxtLink>
            <p v-if="!orderSubmissionEnabled" class="text-sm text-[color:var(--ink-3)]">
              Online payment is temporarily unavailable.
            </p>
          </div>
        </aside>
      </div>

      <div v-else class="wrap--narrow grid gap-6 py-4">
        <p v-if="access === 'ready'" class="state !py-8 text-xl">
          Your cart is empty.
        </p>
        <PurchaseTerms />
        <div v-if="access === 'ready'" class="flex flex-col items-center gap-3 text-center">
          <NuxtLink to="/" class="btn btn--primary">
            Continue Shopping
          </NuxtLink>
          <NuxtLink
            v-if="showSavedOrders"
            to="/orders"
            class="link"
          >
            View your submitted orders
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
