<template>
  <div class="page">
    <Title>About Phoenix Vanz</Title>
    <div class="wrap">
      <header class="head head--split">
        <div class="grid gap-4">
          <p class="eyebrow">Accrington, Lancashire</p>
          <h1 class="display h1">About Phoenix Vanz</h1>
        </div>
        <p class="lede">
          Born out of a passion for adventure and high-quality craftsmanship,
          Phoenix Vanz was founded to provide durable, custom-fit solutions for
          van owners. Whether you're a tradesperson or an outdoor enthusiast, we
          specialize in bespoke roof racks, ladders, and accessories designed to
          elevate your van’s capabilities.
        </p>
      </header>

      <div class="tiles">
        <section class="panel grid content-start gap-4">
          <h2 class="display h3">Why Choose Phoenix Vanz?</h2>
          <ul class="grid gap-3 text-[color:var(--ink-2)]">
            <li class="flex gap-3">
              <Icon name="heroicons:check" class="mt-1 h-5 w-5 shrink-0 text-[color:var(--accent)]" />
              Custom-fit solutions for VW Crafter, Mercedes Sprinter, and MAN TGE.
            </li>
            <li class="flex gap-3">
              <Icon name="heroicons:check" class="mt-1 h-5 w-5 shrink-0 text-[color:var(--accent)]" />
              High-quality materials built for durability in all conditions.
            </li>
            <li class="flex gap-3">
              <Icon name="heroicons:check" class="mt-1 h-5 w-5 shrink-0 text-[color:var(--accent)]" />
              Handmade precision – every piece is crafted to perfection.
            </li>
            <li class="flex gap-3">
              <Icon name="heroicons:check" class="mt-1 h-5 w-5 shrink-0 text-[color:var(--accent)]" />
              Designed for adventure – whether it's work or off-grid living.
            </li>
            <li class="flex gap-3">
              <Icon name="heroicons:check" class="mt-1 h-5 w-5 shrink-0 text-[color:var(--accent)]" />
              Trusted by professionals &amp; vanlifers across the world.
            </li>
          </ul>
        </section>

        <div class="grid gap-4">
          <section class="panel grid gap-3">
            <h2 class="display h3">Our Craftsmanship</h2>
            <p class="muted">
              We take pride in using premium-grade materials to ensure our roof
              racks and ladder systems stand up to heavy loads, tough weather, and
              extreme conditions. Every product is designed and manufactured with
              precision, ensuring maximum safety and performance.
            </p>
          </section>
          <section class="panel grid gap-3">
            <h2 class="display h3">Our Mission</h2>
            <p class="muted">
              Our goal is simple: to provide the best van accessories for
              professionals, travelers, and adventure-seekers. We strive to make
              every journey easier, safer, and more efficient with our expertly
              crafted products.
            </p>
          </section>
        </div>
      </div>

      <section class="visit__card mt-4 md:grid-cols-[1fr_auto] md:items-center">
        <div class="grid gap-3">
          <h2 class="display h2">Get in Touch</h2>
          <p class="muted">
            Have a question? Want a custom build? We're here to help!
          </p>
          <dl class="contact-list mt-2">
            <div>
              <dt>Email</dt>
              <dd><a href="mailto:info@phoenixvanz.com">info@phoenixvanz.com</a></dd>
            </div>
            <div>
              <dt>Call</dt>
              <dd><a href="tel:+447802737739" class="num">07802 737739</a></dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>Accrington, England</dd>
            </div>
          </dl>
        </div>
        <NuxtLink to="/contact" class="btn btn--primary btn--lg">
          Send an enquiry
          <Icon name="heroicons:arrow-right" />
        </NuxtLink>
      </section>
    </div>
  </div>
</template>
