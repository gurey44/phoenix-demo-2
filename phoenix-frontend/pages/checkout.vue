<template>
  <div class="page">
    <div class="wrap">
      <header class="head">
        <p class="eyebrow">Checkout</p>
        <h1 class="display h1">Order details</h1>
      </header>

      <div
        v-if="!orderSubmissionEnabled"
        class="wrap--narrow !w-full max-w-xl"
      >
        <div class="panel grid gap-4">
          <h2 class="display h3">Online payment is temporarily unavailable</h2>
          <p class="muted">
            Phoenix Vanz will confirm the correct fitment, fitting date, lead time and
            payment details directly with you.
          </p>
          <div class="flex flex-wrap gap-3">
            <NuxtLink to="/contact" class="btn btn--primary">
              Contact Phoenix Vanz
            </NuxtLink>
            <a href="tel:+447802737739" class="btn btn--ghost">Call 07802 737739</a>
          </div>
        </div>
      </div>

      <div v-else class="basket">
        <section class="panel">
          <h2 class="display h3 mb-4">Your basket</h2>
          <CartSessionNotice
            class="mb-4"
            :access="access === 'loading' ? '' : access"
            :pending="pending"
            @action="recoverFromNotice"
          />
          <p v-if="basketNotice" class="notice notice--warn mb-4" role="status">
            {{ basketNotice }}
          </p>
          <ul v-if="access === 'ready' && lines.length">
            <li v-for="item in lines" :key="item.item_id" class="border-t border-[color:var(--line)] py-4 first:border-t-0 first:pt-0">
              <h3 class="line-item__name">{{ item.name }}</h3>
              <ul v-if="selectedOptions(item).length" class="opt-list">
                <li
                  v-for="option in selectedOptions(item)"
                  :key="`${item.item_id}-${option.group_id}-${option.option_id}-${option.option_name}`"
                >
                  <span class="min-w-0 break-words">{{ option.group_name }}: {{ option.option_name }}</span>
                  <span class="num shrink-0">{{ optionAdjustmentLabel(option.price_adjustment) }}</span>
                </li>
              </ul>
              <dl class="ledger mt-4">
                <div>
                  <dt>Configured unit price</dt>
                  <dd>{{ moneyLabel(item.configured_unit_price ?? item.price) }}</dd>
                </div>
                <div>
                  <dt>Quantity</dt>
                  <dd>{{ item.quantity }}</dd>
                </div>
                <div class="is-total">
                  <dt>Line total</dt>
                  <dd>{{ moneyLabel(item.line_total) }}</dd>
                </div>
              </dl>
            </li>
          </ul>
          <p v-else-if="access === 'ready'" class="muted">Your basket is empty.</p>
          <div class="mt-4 grid gap-4 border-t border-[color:var(--line)] pt-4">
            <PurchaseTerms />
            <div class="sum">
              <span>Total</span>
              <span>{{ moneyLabel(cartTotal) }}</span>
            </div>
          </div>
          <NuxtLink to="/cart" class="link mt-2">
            Back to basket
          </NuxtLink>
        </section>

        <section class="panel basket__aside">
          <h2 class="display h3 mb-2">Customer and vehicle</h2>
          <p class="mb-4 text-sm leading-relaxed text-[color:var(--ink-2)]">
            No payment will be taken. Phoenix Vanz will confirm fitment and fitting arrangements.
          </p>

          <p v-if="submitting" class="mb-4 text-sm font-semibold" role="status">
            Submitting unpaid order…
          </p>
          <p
            v-if="notice"
            class="notice notice--warn mb-4"
            role="alert"
          >
            {{ notice }}
          </p>
          <div v-if="attemptPhase === 'resolved'" class="notice notice--accent mb-4" role="status">
            <p>You have already submitted this order.</p>
            <p>Changes to your basket apply only to a new order.</p>
            <NuxtLink
              v-if="resolvedReference"
              :to="`/order-confirmation?reference=${encodeURIComponent(resolvedReference)}`"
              class="link"
            >
              View submitted order
            </NuxtLink>
            <button
              v-if="lines.length"
              type="button"
              class="btn btn--ghost"
              @click="requestDifferentOrder"
            >
              Start another order from this basket
            </button>
            <NuxtLink
              v-else-if="access === 'ready'"
              to="/"
              class="link"
            >
              Continue shopping
            </NuxtLink>
          </div>

          <form class="form-grid" novalidate @submit.prevent="submitOrder">
            <div v-for="field in textFields" :key="field.key" class="field">
              <label :for="field.key" class="field__label">{{ field.label }}</label>
              <input
                :id="field.key"
                v-model="fields[field.key]"
                :type="field.type"
                :autocomplete="field.autocomplete"
                :inputmode="field.inputmode"
                :disabled="inputsLocked"
                class="input"
                :aria-invalid="fieldErrors[field.key] ? 'true' : 'false'"
                :aria-describedby="fieldErrors[field.key] ? `${field.key}-error` : undefined"
              />
              <p
                v-if="fieldErrors[field.key]"
                :id="`${field.key}-error`"
                class="field__error"
                role="alert"
              >
                {{ fieldErrors[field.key] }}
              </p>
            </div>

            <div class="field">
              <label for="customer_notes" class="field__label">Notes (optional)</label>
              <textarea
                id="customer_notes"
                v-model="fields.customer_notes"
                rows="3"
                :disabled="inputsLocked"
                class="textarea"
                :aria-invalid="fieldErrors.customer_notes ? 'true' : 'false'"
                :aria-describedby="fieldErrors.customer_notes ? 'customer_notes-error' : undefined"
              />
              <p
                v-if="fieldErrors.customer_notes"
                id="customer_notes-error"
                class="field__error"
                role="alert"
              >
                {{ fieldErrors.customer_notes }}
              </p>
            </div>

            <button
              type="submit"
              class="btn btn--primary btn--lg btn--block"
              :disabled="submitDisabled"
            >
              {{ submitting ? "Submitting unpaid order…" : "Submit unpaid order" }}
            </button>
          </form>

          <button
            v-if="attemptPhase === 'uncertain'"
            type="button"
            class="btn btn--ghost btn--block mt-3"
            :disabled="submitting"
            @click="retryOrder"
          >
            Retry the same order request
          </button>
          <NuxtLink
            v-if="attemptPhase === 'blocked' || attemptPhase === 'conflict'"
            to="/contact"
            class="link mt-4"
          >
            Contact Phoenix Vanz
          </NuxtLink>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { logCartFailure } from "~/utils/cartClient";
import { BASKET_BLOCK_MESSAGES, basketSubmissionBlock } from "~/utils/orderClient";

useHead({
  title: "Order details | Phoenix Vanz",
  meta: [
    {
      name: "description",
      content: "Review your Phoenix Vanz basket and send unpaid order details. No payment is taken.",
    },
  ],
});

const router = useRouter();
const config = useRuntimeConfig();
const orderSubmissionEnabled = computed(() =>
  config.public.orderSubmissionEnabled === true ||
  String(config.public.orderSubmissionEnabled).toLowerCase() === "true",
);

const {
  access,
  pending,
  cart,
  cartTotal,
  loadCart,
  recoverBasket,
} = useCart();
const orders = useOrderSubmission();

const fields = reactive({
  customer_name: "",
  customer_email: "",
  customer_phone: "",
  vehicle_make: "",
  vehicle_model: "",
  vehicle_year: "",
  vehicle_wheelbase: "",
  vehicle_registration: "",
  customer_notes: "",
});
const fieldErrors = ref({});
const notice = ref("");
const submitting = ref(false);
const attemptPhase = ref("idle");
const resolvedReference = ref("");

const textFields = [
  { key: "customer_name", label: "Full name", type: "text", autocomplete: "name" },
  { key: "customer_email", label: "Email", type: "email", autocomplete: "email" },
  { key: "customer_phone", label: "Phone", type: "tel", autocomplete: "tel" },
  { key: "vehicle_make", label: "Vehicle make", type: "text", autocomplete: "off" },
  { key: "vehicle_model", label: "Vehicle model", type: "text", autocomplete: "off" },
  { key: "vehicle_year", label: "Vehicle year", type: "text", autocomplete: "off", inputmode: "numeric" },
  { key: "vehicle_wheelbase", label: "Wheelbase", type: "text", autocomplete: "off" },
  { key: "vehicle_registration", label: "Vehicle registration (optional)", type: "text", autocomplete: "off" },
];

const lines = computed(() => (access.value === "ready" ? cart.value?.items || [] : []));
const basketCode = computed(() => basketSubmissionBlock({
  cart: cart.value,
  access: access.value,
  pending: pending.value,
}));
const basketNotice = computed(() => (basketCode.value ? BASKET_BLOCK_MESSAGES[basketCode.value] : ""));
const inputsLocked = computed(() =>
  submitting.value
  || attemptPhase.value === "uncertain"
  || attemptPhase.value === "conflict"
  || attemptPhase.value === "blocked"
  || attemptPhase.value === "resolved",
);
const submitDisabled = computed(() =>
  submitting.value
  || Boolean(basketCode.value)
  || attemptPhase.value === "uncertain"
  || attemptPhase.value === "blocked"
  || attemptPhase.value === "conflict"
  || attemptPhase.value === "resolved",
);

const syncAttempt = () => {
  const current = orders.status();
  attemptPhase.value = current.phase;
  resolvedReference.value = current.reference || "";
};

const applyResult = async (result) => {
  syncAttempt();
  if (!result || result.outcome === "duplicate") return;
  if (result.outcome === "success") {
    await router.push({ path: "/order-confirmation", query: { reference: result.order.reference } });
    return;
  }
  notice.value = result.message || "";
  if (result.field) fieldErrors.value = { [result.field]: result.message };
};

const submitOrder = async () => {
  if (submitDisabled.value) return;
  notice.value = "";
  fieldErrors.value = {};
  submitting.value = true;
  try {
    await applyResult(await orders.submit(fields));
  } finally {
    submitting.value = false;
    syncAttempt();
  }
};

const retryOrder = async () => {
  if (submitting.value || attemptPhase.value !== "uncertain") return;
  notice.value = "";
  submitting.value = true;
  try {
    await applyResult(await orders.retry());
  } finally {
    submitting.value = false;
    syncAttempt();
  }
};

const requestDifferentOrder = () => {
  if (!orders.startNewOrder()) return;
  notice.value = "";
  syncAttempt();
};

const recoverFromNotice = async () => {
  try {
    await recoverBasket();
  } catch (error) {
    logCartFailure("cart-refresh", error);
    notice.value = error?.customerMessage || "The basket could not be confirmed.";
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

const selectedOptions = (item) => (Array.isArray(item?.selected_options) ? item.selected_options : []);

onMounted(async () => {
  syncAttempt();
  if (!orderSubmissionEnabled.value) return;
  try {
    await loadCart();
  } catch (error) {
    logCartFailure("cart-read", error);
  }
});
</script>
