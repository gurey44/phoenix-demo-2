<script setup>
import { nextTick, reactive, ref } from "vue";

useHead({
  title: "Contact Phoenix Vanz",
  meta: [
    {
      name: "description",
      content:
        "Contact Phoenix Vanz in Accrington about bespoke campervan roof racks, ladders, carriers and fitting.",
    },
  ],
});

const pageUrl = useRequestURL();

const form = reactive({
  name: "",
  email: "",
  phone: "",
  message: "",
  website: "",
});

const fieldErrors = reactive({
  name: "",
  email: "",
  phone: "",
  message: "",
  website: "",
});

const submitting = ref(false);
const formError = ref("");
const successMessage = ref("");
const successReference = ref("");
const successRegion = ref(null);

const fieldIds = {
  name: "contact-name",
  email: "contact-email",
  phone: "contact-phone",
  message: "contact-message",
  website: "contact-website",
};

function describedBy(field) {
  return fieldErrors[field] ? `${fieldIds[field]}-error` : undefined;
}

function resetCustomerFields() {
  form.name = "";
  form.email = "";
  form.phone = "";
  form.message = "";
  form.website = "";
}

function clearFieldErrors() {
  fieldErrors.name = "";
  fieldErrors.email = "";
  fieldErrors.phone = "";
  fieldErrors.message = "";
  fieldErrors.website = "";
}

function firstMessage(value) {
  if (Array.isArray(value) && value.length) return String(value[0] || "");
  if (typeof value === "string") return value;
  return "";
}

function applyServerFieldErrors(errors) {
  if (!errors || typeof errors !== "object") return;
  for (const field of Object.keys(fieldErrors)) {
    fieldErrors[field] = firstMessage(errors[field]);
  }
}

function clientFieldErrors() {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();
  const message = form.message.trim();

  if (!name) errors.name = "Enter your name.";
  else if (name.length > 120) errors.name = "Name must be 120 characters or fewer.";

  if (!email) errors.email = "Enter your email address.";
  else if (!email.includes("@")) errors.email = "Enter a valid email address.";

  if (phone.length > 50) errors.phone = "Phone must be 50 characters or fewer.";

  if (!message) errors.message = "Enter a message.";
  else if (message.length > 5000) {
    errors.message = "Message must be 5000 characters or fewer.";
  }

  return errors;
}

async function submitEnquiry() {
  if (submitting.value) return;

  formError.value = "";
  successMessage.value = "";
  successReference.value = "";
  clearFieldErrors();

  const localErrors = clientFieldErrors();
  if (Object.keys(localErrors).length) {
    Object.assign(fieldErrors, localErrors);
    formError.value = "Please correct the highlighted fields.";
    return;
  }

  submitting.value = true;

  try {
    const response = await $fetch.raw("/api/contact", {
      method: "POST",
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        website: form.website,
        source_url: `${pageUrl.origin}${pageUrl.pathname}`,
      },
    });

    const data = response._data || {};
    if (response.status === 201 && data.success === true) {
      successMessage.value =
        data.message ||
        "Thanks — your enquiry has been received. We will get back to you shortly.";
      successReference.value = data.reference || "";
      resetCustomerFields();
      clearFieldErrors();
      await nextTick();
      successRegion.value?.focus?.();
      return;
    }

    formError.value =
      data.error ||
      "We could not send your enquiry right now. Please try again shortly or contact Phoenix Vanz by phone.";
  } catch (error) {
    const data = error?.data || error?.response?._data || {};
    applyServerFieldErrors(data.errors);

    const safeError =
      typeof data.error === "string" && data.code !== "CONTACT_PROXY_FORBIDDEN"
        ? data.error
        : "";

    formError.value =
      safeError ||
      "We could not send your enquiry right now. Please try again shortly or contact Phoenix Vanz by phone.";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="page">
    <div class="wrap">
      <header class="head head--split">
        <div class="grid gap-4">
          <p class="eyebrow">Contact the workshop</p>
          <h1 class="display h1">Get in Touch</h1>
        </div>
        <p class="lede">Let's build your dream van together. Tell us your van and what you need, and we will get back to you.</p>
      </header>

      <div class="visit">
        <form
          class="visit__card relative"
          :aria-busy="submitting ? 'true' : 'false'"
          @submit.prevent="submitEnquiry"
        >
          <div
            v-if="successMessage"
            id="contact-success"
            ref="successRegion"
            tabindex="-1"
            role="status"
            aria-live="polite"
            class="notice notice--ok outline-none"
          >
            <p>{{ successMessage }}</p>
            <p v-if="successReference" class="font-semibold">
              Your reference: {{ successReference }}
            </p>
          </div>

          <div
            v-if="formError"
            id="contact-form-error"
            role="alert"
            class="notice notice--error"
          >
            {{ formError }}
          </div>

          <div class="hp" aria-hidden="true">
            <label for="contact-website">Website</label>
            <input
              id="contact-website"
              v-model="form.website"
              type="text"
              name="website"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <div class="form-grid form-grid--2">
            <div class="field">
              <label for="contact-name" class="field__label">Name</label>
              <input
                id="contact-name"
                v-model="form.name"
                type="text"
                name="name"
                required
                maxlength="120"
                autocomplete="name"
                class="input"
                :aria-invalid="fieldErrors.name ? 'true' : 'false'"
                :aria-describedby="describedBy('name')"
              />
              <p v-if="fieldErrors.name" id="contact-name-error" class="field__error">
                {{ fieldErrors.name }}
              </p>
            </div>

            <div class="field">
              <label for="contact-email" class="field__label">Email</label>
              <input
                id="contact-email"
                v-model="form.email"
                type="email"
                name="email"
                required
                maxlength="254"
                autocomplete="email"
                class="input"
                :aria-invalid="fieldErrors.email ? 'true' : 'false'"
                :aria-describedby="describedBy('email')"
              />
              <p v-if="fieldErrors.email" id="contact-email-error" class="field__error">
                {{ fieldErrors.email }}
              </p>
            </div>

            <div class="field span-2">
              <label for="contact-phone" class="field__label">
                Phone
                <small>(optional)</small>
              </label>
              <input
                id="contact-phone"
                v-model="form.phone"
                type="tel"
                name="phone"
                maxlength="50"
                autocomplete="tel"
                class="input"
                :aria-invalid="fieldErrors.phone ? 'true' : 'false'"
                :aria-describedby="describedBy('phone')"
              />
              <p v-if="fieldErrors.phone" id="contact-phone-error" class="field__error">
                {{ fieldErrors.phone }}
              </p>
            </div>

            <div class="field span-2">
              <label for="contact-message" class="field__label">Message</label>
              <textarea
                id="contact-message"
                v-model="form.message"
                name="message"
                required
                maxlength="5000"
                rows="6"
                placeholder="Your van (make, model, year, wheelbase) and what you would like fitted."
                class="textarea"
                :aria-invalid="fieldErrors.message ? 'true' : 'false'"
                :aria-describedby="describedBy('message')"
              />
              <p v-if="fieldErrors.message" id="contact-message-error" class="field__error">
                {{ fieldErrors.message }}
              </p>
            </div>
          </div>

          <button
            type="submit"
            class="btn btn--primary btn--lg btn--block"
            :disabled="submitting"
          >
            {{ submitting ? "Sending…" : "Send Message" }}
          </button>
        </form>

        <div class="visit__card">
          <h2 class="display h3">The workshop</h2>
          <dl class="contact-list">
            <div>
              <dt>Phone</dt>
              <dd><a href="tel:+447802737739" class="num">07802 737739</a></dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd><a href="mailto:sales@phoenixvanz.com">sales@phoenixvanz.com</a></dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                Phoenix Vanz, Unit 10, Fairfield Business Park, Fairfield Street,
                Accrington BB5 0LG
              </dd>
            </div>
          </dl>
          <PurchaseTerms />
        </div>
      </div>

      <div class="map-frame mt-4">
        <iframe
          title="Map of Phoenix Vanz, Unit 10 Fairfield Business Park, Accrington"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2382.720247676672!2d-2.361761384053413!3d53.75010598007048!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487b9dc63f0557df%3A0x23a5d891ce20f0fc!2sPhoenix%20Vanz%2C%20Unit%2010%2C%20Fairfield%20Business%20Park%2C%20Fairfield%20St%2C%20Accrington%20BB5%200LG%2C%20UK!5e0!3m2!1sen!2sus!4v1713524307537!5m2!1sen!2sus"
          width="100%"
          height="420"
          allowfullscreen
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  </div>
</template>
