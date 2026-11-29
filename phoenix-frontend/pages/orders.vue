<template>
  <div class="page">
    <div class="wrap--narrow">
      <header class="head">
        <p class="eyebrow">Guest session</p>
        <h1 class="display h1">Your orders</h1>
        <p class="muted text-sm leading-relaxed">
          These orders are accessible using this browser's current guest session.
          They are not available as a permanent account or on another device.
        </p>
      </header>

      <p v-if="state === 'loading'" class="state" role="status">Loading your orders…</p>

      <div v-else-if="state === 'success' || state === 'empty'" class="grid gap-4">
        <p v-if="state === 'empty'" class="panel muted">
          You have no submitted orders in this browser session.
        </p>
        <ul v-else class="panel !py-2">
          <li v-for="order in orders" :key="order.reference" class="border-t border-[color:var(--line)] py-5 first:border-t-0">
            <h2 class="display h3 break-all">{{ order.reference }}</h2>
            <dl class="ledger mt-3">
              <div>
                <dt>Submitted</dt>
                <dd>{{ submittedLabel(order.created_at) }}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>£{{ order.full_total }}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{{ paymentLabel(order.payment_status) }}</dd>
              </div>
            </dl>
            <NuxtLink
              :to="`/order-confirmation?reference=${encodeURIComponent(order.reference)}`"
              class="link mt-2"
            >
              View order
            </NuxtLink>
          </li>
        </ul>
        <div v-if="state === 'success'" class="flex items-center justify-between gap-3">
          <button
            type="button"
            class="btn btn--ghost"
            :disabled="page <= 1"
            @click="load(page - 1)"
          >
            Previous
          </button>
          <p class="text-sm muted">Page {{ page }}</p>
          <button
            type="button"
            class="btn btn--ghost"
            :disabled="!hasMore"
            @click="load(page + 1)"
          >
            Next
          </button>
        </div>
      </div>

      <div v-else-if="state === 'unavailable'" class="notice notice--warn">
        <h2>Orders are not available</h2>
        <p>{{ message }}</p>
        <p class="text-sm">Opening this page does not start a new guest session.</p>
      </div>

      <div v-else class="notice notice--warn">
        <h2>Your orders could not be loaded</h2>
        <p>{{ message }}</p>
        <div>
          <button
            type="button"
            class="btn btn--primary"
            @click="load(page)"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { formatSubmittedAt, ORDER_MESSAGES, paymentStatusLabel } from "~/utils/orderClient";

useHead({
  title: "Your orders | Phoenix Vanz",
  meta: [
    {
      name: "description",
      content: "View unpaid Phoenix Vanz orders saved for this browser's guest session. No payment is taken.",
    },
  ],
});

const history = useOrderHistory();
const { showSavedOrders } = history;
const state = ref("loading");
const message = ref("");
const orders = ref([]);
const page = ref(1);
const hasMore = ref(false);

const submittedLabel = (value) => formatSubmittedAt(value);
const paymentLabel = (value) => paymentStatusLabel(value);

function applyResult(result) {
  if (result.outcome === "success" || result.outcome === "empty") {
    page.value = result.list.page;
    hasMore.value = result.list.has_more;
    orders.value = result.list.orders;
    state.value = result.outcome;
    return;
  }
  orders.value = [];
  hasMore.value = false;
  message.value = result.message;
  state.value = result.outcome === "unavailable" ? "unavailable" : "service";
}

async function load(requestedPage, refresh = false) {
  orders.value = [];
  hasMore.value = false;
  state.value = "loading";
  message.value = "";
  let result = await history.read(requestedPage, { refresh });
  if (result.stale && showSavedOrders.value) {
    result = await history.read(requestedPage, { refresh: true });
  }
  if (result.stale) {
    orders.value = [];
    hasMore.value = false;
    if (showSavedOrders.value) {
      message.value = ORDER_MESSAGES.listService;
      state.value = "service";
      return;
    }
    message.value = ORDER_MESSAGES.listUnavailable;
    state.value = "unavailable";
    return;
  }
  applyResult(result);
}

onMounted(() => load(1));
</script>
