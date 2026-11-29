<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { asArray } from "~/utils/apiData";

const config = useRuntimeConfig();
const siteRoot = `${String(config.public.siteUrl || "").replace(/\/+$/, "")}/`;
const pageTitle = "Campervan roof racks and ladders";
const fullTitle = `${pageTitle} | Phoenix Vanz`;
const pageDescription =
  "Bespoke campervan roof racks, ladders, carriers and fabrication, designed and fitted by Phoenix Vanz in Lancashire.";

useHead({
  title: pageTitle,
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} | Phoenix Vanz` : "Phoenix Vanz",
  meta: [
    { name: "description", content: pageDescription },
    { property: "og:type", content: "website" },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: pageDescription },
    { property: "og:url", content: siteRoot },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: pageDescription },
  ],
  link: [{ rel: "canonical", href: siteRoot }],
});

const fallbackSlides = ref([]);
let fallbackSlidesPromise = null;

const loadFallbackSlides = async () => {
  if (fallbackSlides.value.length) return;

  if (!fallbackSlidesPromise) {
    fallbackSlidesPromise = Promise.all([
      import("~/assets/images/home/crafter-beach.jpg"),
      import("~/assets/images/home/crafter-bike.jpg"),
      import("~/assets/images/home/sidebar.jpg"),
    ]).then(([beach, bike, sidebar]) => [
      {
        id: "fallback-beach",
        title: "Phoenix Vanz",
        subtitle: "Bespoke fabrication for your van",
        image: beach.default,
        mobile_image: null,
        button_text: "Explore our products",
        button_url: "#products",
      },
      {
        id: "fallback-bike",
        title: "Built for work and adventure",
        subtitle:
          "Campervan accessories designed and fitted in Lancashire",
        image: bike.default,
        mobile_image: null,
        button_text: "Shop by product",
        button_url: "#products",
      },
      {
        id: "fallback-sidebar",
        title: "Made around your van",
        subtitle:
          "Roof racks, ladders, carriers and bespoke fabrication",
        image: sidebar.default,
        mobile_image: null,
        button_text: "Contact Phoenix Vanz",
        button_url: "/contact",
      },
    ]);
  }

  fallbackSlides.value = await fallbackSlidesPromise;
};

const { data: slidePayload } = await useFetch("/api/slides", {
  key: "home-slides",
  default: () => [],
});

const remoteSlides = computed(() =>
  asArray(slidePayload.value, ["slides"]).filter((slide) => slide?.image),
);

if (!remoteSlides.value.length) {
  await loadFallbackSlides();
}

const slides = computed(() =>
  remoteSlides.value.length
    ? remoteSlides.value
    : fallbackSlides.value,
);


const currentIndex = ref(0);
const prefersReducedMotion = ref(false);
const isUserPaused = ref(false);
const isHoverPaused = ref(false);
const isFocusPaused = ref(false);
let motionPreference = null;

const currentSlide = computed(() => {
  const availableSlides = Array.isArray(slides.value)
    ? slides.value
    : [];

  if (!availableSlides.length) {
    return null;
  }

  return (
    availableSlides[currentIndex.value]
    ?? availableSlides[0]
    ?? null
  );
});

let intervalId = null;

const stopAutoplay = () => {
  if (intervalId && import.meta.client) window.clearInterval(intervalId);
  intervalId = null;
};

const startAutoplay = () => {
  if (!import.meta.client) return;
  stopAutoplay();
  if (
    slides.value.length < 2
    || prefersReducedMotion.value
    || isUserPaused.value
    || isHoverPaused.value
    || isFocusPaused.value
  ) {
    return;
  }

  intervalId = window.setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % slides.value.length;
  }, 5000);
};

const goToSlide = (index) => {
  currentIndex.value = index;
  startAutoplay();
};

const previousSlide = () => {
  currentIndex.value =
    (currentIndex.value - 1 + slides.value.length) % slides.value.length;
  startAutoplay();
};

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.value.length;
  startAutoplay();
};

const pauseForHover = () => {
  isHoverPaused.value = true;
  stopAutoplay();
};

const resumeAfterHover = () => {
  isHoverPaused.value = false;
  startAutoplay();
};

const pauseForFocus = () => {
  isFocusPaused.value = true;
  stopAutoplay();
};

const handleFocusOut = (event) => {
  if (event.currentTarget?.contains(event.relatedTarget)) return;
  isFocusPaused.value = false;
  startAutoplay();
};

const toggleAutoplay = () => {
  if (prefersReducedMotion.value) return;

  isUserPaused.value = !isUserPaused.value;
  if (isUserPaused.value) {
    stopAutoplay();
  } else {
    startAutoplay();
  }
};

const updateMotionPreference = (event) => {
  prefersReducedMotion.value = event.matches;
  if (event.matches) {
    stopAutoplay();
  } else if (!isUserPaused.value) {
    startAutoplay();
  }
};

watch(
  () => slides.value.length,
  () => {
    currentIndex.value = 0;
    startAutoplay();
  },
);

onMounted(() => {
  motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  prefersReducedMotion.value = motionPreference.matches;
  motionPreference.addEventListener("change", updateMotionPreference);
  startAutoplay();
});

onUnmounted(() => {
  stopAutoplay();
  motionPreference?.removeEventListener("change", updateMotionPreference);
});
</script>

<template>
  <section
    class="hero"
    aria-roledescription="carousel"
    aria-label="Phoenix Vanz highlights"
    @mouseenter="pauseForHover"
    @mouseleave="resumeAfterHover"
    @focusin="pauseForFocus"
    @focusout="handleFocusOut"
  >
    <h1 class="sr-only">Bespoke campervan roof racks and ladders</h1>

    <Transition name="hero-image">
      <div
        v-if="currentSlide?.image"
        :key="
          currentSlide?.id
          || currentSlide?.image
          || currentIndex
        "
        class="hero__img"
      >
        <picture class="block h-full w-full">
          <source
            v-if="currentSlide?.mobile_image"
            media="(max-width: 767px)"
            :srcset="currentSlide?.mobile_image"
          />

          <img
            :src="currentSlide?.image"
            alt=""
            loading="eager"
            :fetchpriority="
              currentIndex === 0 ? 'high' : 'auto'
            "
            decoding="async"
          />
        </picture>
      </div>
    </Transition>

    <div v-if="currentSlide" class="wrap hero__inner">
      <Transition name="hero-copy" mode="out-in">
        <div :key="currentSlide.id || currentIndex" class="grid gap-6">
          <p class="eyebrow">Made to order · Fitted in Accrington</p>
          <p class="display hero__title">
            {{ currentSlide.title || "Phoenix Vanz" }}
          </p>
          <p class="hero__sub">
            {{
              currentSlide.subtitle
                || "Bespoke campervan roof racks, ladders, carriers and fabrication, designed and fitted by Phoenix Vanz in Lancashire."
            }}
          </p>

          <div class="hero__actions">
            <NuxtLink
              v-if="currentSlide.button_text && currentSlide.button_url?.startsWith('/')"
              :to="currentSlide.button_url"
              class="btn btn--primary btn--lg"
            >
              {{ currentSlide.button_text }}
              <Icon name="heroicons:arrow-right" />
            </NuxtLink>
            <a
              v-else-if="currentSlide.button_text && currentSlide.button_url"
              :href="currentSlide.button_url"
              class="btn btn--primary btn--lg"
            >
              {{ currentSlide.button_text }}
              <Icon name="heroicons:arrow-right" />
            </a>
            <NuxtLink to="/contact" class="btn btn--on-photo btn--lg">
              Talk to the workshop
            </NuxtLink>
          </div>
        </div>
      </Transition>

      <div v-if="slides.length > 1" class="hero__controls">
        <div class="hero__dots" role="group" aria-label="Choose slide">
          <button
            v-for="(_slide, index) in slides"
            :key="`dot-${index}`"
            type="button"
            class="hero__dot"
            :aria-label="`Show slide ${index + 1} of ${slides.length}`"
            :aria-current="currentIndex === index ? 'true' : undefined"
            @click="goToSlide(index)"
          >
            <span aria-hidden="true"></span>
          </button>
          <span class="hero__count" aria-hidden="true">
            {{ String(currentIndex + 1).padStart(2, "0") }} / {{ String(slides.length).padStart(2, "0") }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="hero__btn"
            aria-label="Previous slide"
            @click="previousSlide"
          >
            <Icon name="heroicons:chevron-left" />
          </button>
          <button
            type="button"
            class="hero__btn"
            :aria-label="
              prefersReducedMotion
                ? 'Autoplay disabled by reduced-motion preference'
                : isUserPaused
                  ? 'Play slideshow'
                  : 'Pause slideshow'
            "
            :aria-pressed="isUserPaused || prefersReducedMotion"
            :disabled="prefersReducedMotion"
            @click="toggleAutoplay"
          >
            <Icon
              :name="
                isUserPaused || prefersReducedMotion
                  ? 'heroicons:play'
                  : 'heroicons:pause'
              "
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            class="hero__btn"
            aria-label="Next slide"
            @click="nextSlide"
          >
            <Icon name="heroicons:chevron-right" />
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Selling points under the hero. Edit the list in components/HomeFacts.vue. -->
  <HomeFacts />

  <div id="products">
    <AccessoriesGrid />
  </div>

  <section class="section section--tight section--raised" aria-labelledby="built-title">
    <div class="wrap">
      <div class="head head--split">
        <h2 id="built-title" class="display h2">Elevate your van with Phoenix Vanz</h2>
        <div class="grid justify-items-start gap-5">
          <p class="lede">
            Looking for a rugged, custom-fit roof rack or ladder system for your VW
            Crafter, Mercedes Sprinter, or MAN TGE? At Phoenix Vanz, we specialise
            in bespoke, high-quality solutions designed for durability, safety and
            practical use. Whether your van is for work, weekends away or off-grid
            travel, our team builds each setup around the vehicle and the way you
            use it.
          </p>
          <NuxtLink to="/shop/roof-racks" class="btn btn--primary">
            See the roof racks
            <Icon name="heroicons:arrow-right" />
          </NuxtLink>
        </div>
      </div>
      <div class="bench">
        <VanBlueprint caption="Build sheet · Crafter · Sprinter · TGE" />
        <div class="bench__legend" aria-hidden="true">
          <span><i></i> Fits your van</span>
          <span><i class="on"></i> Made and fitted by Phoenix Vanz</span>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--tight" aria-labelledby="process-title">
    <div class="wrap">
      <div class="head">
        <h2 id="process-title" class="display h2">From enquiry to fitting day</h2>
      </div>
      <ol class="timeline">
        <li>
          <span class="timeline__when">Step 1 · Online or by phone</span>
          <h3 class="display h3">Choose your setup</h3>
          <p>Pick your product and options. Your basket shows the confirmed price from Phoenix Vanz, or call the workshop to talk it through.</p>
        </li>
        <li>
          <span class="timeline__when">Step 2 · About 4 weeks</span>
          <h3 class="display h3">Made to order</h3>
          <p>Every product is made to order in our Accrington workshop, for your van and the way you use it.</p>
        </li>
        <li>
          <span class="timeline__when">Step 3 · Fitting day</span>
          <h3 class="display h3">Fitted by the makers</h3>
          <p>Bring the van to the workshop and we fit it. Fitting is included in the displayed price. No delivery.</p>
        </li>
      </ol>
    </div>
  </section>

  <CustomerReviews />

  <section class="section section--tight section--raised" aria-labelledby="faq-title">
    <div class="wrap faq-layout">
      <h2 id="faq-title" class="display h2">Before you book</h2>
      <div class="faq">
        <details>
          <summary>Do you deliver or post products?<Icon name="heroicons:plus" /></summary>
          <div>No. Every product is made to order and fitted at our workshop in Accrington, Lancashire. Fitting is included in the displayed price.</div>
        </details>
        <details>
          <summary>How long does it take?<Icon name="heroicons:plus" /></summary>
          <div>Typical lead time is approximately 4 weeks. We confirm the fitting date with you directly.</div>
        </details>
        <details>
          <summary>Which vans do you fit?<Icon name="heroicons:plus" /></summary>
          <div>Mainly the VW Crafter, Mercedes Sprinter and MAN TGE. Some products, like the bike carrier frame for the Boxer, Ducato and Relay, fit other vans. Each product page lists the vans it fits. If yours isn't there, ask us.</div>
        </details>
        <details>
          <summary>Do prices include VAT?<Icon name="heroicons:plus" /></summary>
          <div>Phoenix Vanz does not add VAT. The price you see includes fitting.</div>
        </details>
        <details>
          <summary>Can I pay online?<Icon name="heroicons:plus" /></summary>
          <div>Not yet. Add products to your basket to see the confirmed price, then contact us to order. We confirm fitment, fitting date and payment details directly with you.</div>
        </details>
        <details>
          <summary>Can you build something custom?<Icon name="heroicons:plus" /></summary>
          <div>Yes. We make bespoke mini racks and one-off fabrication. Tell us about your van and what you need on the contact form or by phone.</div>
        </details>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="visit-title">
    <div class="wrap visit">
      <div class="visit__card">
        <h2 id="visit-title" class="display h2">Come and see the steel</h2>
        <p class="lede">Every product is fitted here, at our Accrington workshop. Call ahead before you visit.</p>
        <dl class="contact-list">
          <div>
            <dt>Workshop</dt>
            <dd>Unit 10, Fairfield Business Park,<br />Fairfield Street, Accrington BB5 0LG</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd><a href="tel:+447802737739" class="num">07802 737739</a></dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd><a href="mailto:sales@phoenixvanz.com">sales@phoenixvanz.com</a></dd>
          </div>
        </dl>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/contact" class="btn btn--primary">
            Send an enquiry
            <Icon name="heroicons:arrow-right" />
          </NuxtLink>
          <a
            class="btn btn--ghost"
            href="https://www.google.com/maps/search/?api=1&query=Phoenix+Vanz+Fairfield+Business+Park+Accrington+BB5+0LG"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="heroicons:map-pin" />
            Directions
          </a>
        </div>
      </div>
      <div v-if="slides[slides.length - 1]?.image" class="visit__photo">
        <img
          :src="slides[slides.length - 1].image"
          alt="A van fitted by Phoenix Vanz"
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-copy-enter-active,
.hero-copy-leave-active {
  transition: opacity 250ms ease, transform 250ms ease;
}

.hero-copy-enter-from,
.hero-copy-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
.hero-image-enter-active,
.hero-image-leave-active {
  transition: opacity 500ms ease;
}

.hero-image-enter-from,
.hero-image-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .hero-copy-enter-active,
  .hero-copy-leave-active,
  .hero-image-enter-active,
  .hero-image-leave-active {
    transition: none;
  }
}
</style>
