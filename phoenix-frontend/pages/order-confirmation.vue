<template>
  <div class="page">
    <div class="wrap--narrow">
      <header class="head">
        <p class="eyebrow">Unpaid order</p>
        <h1 class="display h1">Order confirmation</h1>
      </header>

      <p v-if="state === 'loading'" class="state" role="status">Loading your order…</p>

      <template v-else>
        <p
          v-if="basketWarning && state === 'success'"
          class="notice notice--warn mb-4"
          role="status"
        >
          Your order was saved, but the basket could not be refreshed. Review your basket before starting another order.
          <NuxtLink to="/cart" class="ml-1 font-semibold underline">Review your basket</NuxtLink>
        </p>

        <div v-if="state === 'success' && order" class="panel grid gap-8">
          <div class="notice notice--ok">
            <p class="text-lg font-semibold">Your order has been received. No payment has been taken.</p>
            <p>Your order is awaiting a deposit and confirmation of fitting arrangements.</p>
            <p>Reference: <strong class="num">{{ order.reference }}</strong></p>
          </div>

          <section>
            <h2 class="display h3 mb-3">Saved products</h2>
            <ul>
              <li v-for="(item, index) in order.items" :key="`${item.product_name}-${index}`" class="border-t border-[color:var(--line)] py-4 first:border-t-0">
                <h3 class="font-semibold">{{ item.product_name }}</h3>
                <ul v-if="item.options.length" class="opt-list">
                  <li v-for="option in item.options" :key="`${option.group_name}-${option.option_name}`">
                    {{ option.group_name }}: {{ option.option_name }}
                    ({{ option.price_adjustment === "0.00" ? "Included" : `+£${option.price_adjustment}` }})
                  </li>
                </ul>
                <dl class="ledger mt-3">
                  <div>
                    <dt>Quantity</dt>
                    <dd>{{ item.quantity }}</dd>
                  </div>
                  <div>
                    <dt>Configured unit price</dt>
                    <dd>£{{ item.configured_unit_price }}</dd>
                  </div>
                  <div class="is-total">
                    <dt>Line total</dt>
                    <dd>£{{ item.line_total }}</dd>
                  </div>
                </dl>
              </li>
            </ul>
          </section>

          <section>
            <h2 class="display h3 mb-3">Customer and vehicle</h2>
            <dl class="ledger">
              <div><dt>Name</dt><dd>{{ order.customer_name }}</dd></div>
              <div><dt>Email</dt><dd>{{ order.customer_email }}</dd></div>
              <div><dt>Phone</dt><dd>{{ order.customer_phone }}</dd></div>
              <div><dt>Make</dt><dd>{{ order.vehicle_make }}</dd></div>
              <div><dt>Model</dt><dd>{{ order.vehicle_model }}</dd></div>
              <div><dt>Year</dt><dd>{{ order.vehicle_year }}</dd></div>
              <div><dt>Wheelbase</dt><dd>{{ order.vehicle_wheelbase }}</dd></div>
              <div v-if="order.vehicle_registration">
                <dt>Registration</dt><dd>{{ order.vehicle_registration }}</dd>
              </div>
              <div v-if="order.customer_notes">
                <dt>Notes</dt><dd>{{ order.customer_notes }}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 class="display h3 mb-3">Payment</h2>
            <dl class="ledger">
              <div><dt>Full total</dt><dd>£{{ order.full_total }}</dd></div>
              <div><dt>Deposit required</dt><dd>£{{ order.deposit_required }}</dd></div>
              <div>
                <dt>Balance after the deposit</dt>
                <dd>£{{ order.balance_on_completion }}</dd>
              </div>
              <div class="is-total"><dt>Payment</dt><dd>Unpaid</dd></div>
            </dl>
            <p class="mt-3 text-sm text-[color:var(--ink-3)]">
              The full total is unpaid. The balance after the deposit is not an amount due now.
            </p>
          </section>
        </div>

        <div v-else-if="state === 'unavailable'" class="notice notice--warn">
          <h2>This order is not available</h2>
          <p>{{ message }}</p>
          <div>
            <NuxtLink to="/contact" class="btn btn--primary">
              Contact Phoenix Vanz
            </NuxtLink>
          </div>
        </div>

        <div v-else class="notice notice--warn">
          <h2>The order could not be confirmed</h2>
          <p>{{ message }}</p>
          <div>
            <button
              type="button"
              class="btn btn--primary"
              @click="load"
            >
              Try again
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { ORDER_MESSAGES } from "~/utils/orderClient";

useHead({
  title: "Order confirmation | Phoenix Vanz",
  meta: [
    {
      name: "description",
      content: "View an unpaid Phoenix Vanz order confirmation. No payment is taken on this page.",
    },
  ],
});

const route = useRoute();
const orders = useOrderSubmission();
const history = useOrderHistory();
const reference = computed(() => String(route.query.reference || ""));
const basketWarning = computed(() => orders.status().basketWarning);
const state = ref("loading");
const message = ref("");
const order = ref(null);

async function load() {
  order.value = null;
  if (!reference.value) {
    state.value = "unavailable";
    message.value = "This order is not available.";
    return;
  }
  state.value = "loading";
  message.value = "";
  const result = await history.readConfirmation(reference.value);
  if (result.stale || result.outcome !== "success") {
    order.value = null;
  }
  if (result.stale) {
    message.value = ORDER_MESSAGES.unavailable;
    state.value = "unavailable";
    return;
  }
  if (result.outcome === "success") {
    order.value = result.order;
    state.value = "success";
    return;
  }
  message.value = result.message;
  state.value = result.outcome === "unavailable" ? "unavailable" : "service";
}

onMounted(load);
watch(reference, load);
</script>
