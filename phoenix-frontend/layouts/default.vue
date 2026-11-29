<template>
  <div class="flex min-h-screen flex-col pt-20">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-full focus:bg-[color:var(--accent)] focus:px-4 focus:py-2 focus:text-[color:var(--accent-ink)]">
      Skip to content
    </a>
    <Navbar />
    <main id="main" class="flex-grow">
      <slot />
    </main>
    <Footer />
    <ClientOnly>
      <ToastContainer />
    </ClientOnly>
  </div>
</template>
