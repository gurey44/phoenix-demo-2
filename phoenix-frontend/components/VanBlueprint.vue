<!--
  Decorative side elevation of a high-roof panel van, drawn as a fabrication blueprint (from the pitch).
  Each fitment ignites in turn. Pure SVG + CSS (forge.css: .blueprint, .bp-*), no JavaScript.
-->
<script setup>
defineProps({
  caption: { type: String, default: "" },
  wheelbase: { type: String, default: "" },
});

const struts = Array.from({ length: 13 }, (_, i) => 112 + i * 40);
const rungs = Array.from({ length: 9 }, (_, i) => 78 + i * 24);
</script>

<template>
  <svg
    class="blueprint blueprint--cycle"
    viewBox="0 0 900 400"
    role="img"
    aria-label="Blueprint of a panel van showing where a roof rack, side ladder, side steps, rear ladder and wheel carrier fit"
  >
    <defs>
      <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" class="bp-gridline" />
      </pattern>
    </defs>
    <rect width="900" height="400" fill="url(#bp-grid)" />
    <text v-if="caption" class="bp-caption" x="24" y="34">{{ caption }}</text>
    <line class="bp-ground" x1="0" y1="346" x2="900" y2="346" />

    <g class="bp-body">
      <path d="M70 300 L70 92 Q70 70 92 68 L606 62 Q636 62 650 80 L740 176 Q750 186 770 190 L818 198 Q842 203 844 226 L846 284 Q846 300 830 300 L742 300 A58 58 0 0 0 626 300 L268 300 A58 58 0 0 0 152 300 Z" />
      <path d="M600 86 L644 86 L716 172 L600 172 Z" class="bp-thin" />
      <rect x="108" y="96" width="150" height="58" rx="6" class="bp-thin" />
      <path d="M596 70 L596 300 M432 72 L432 300 M432 118 L590 118" class="bp-thin" />
      <path d="M70 200 L770 200" class="bp-faint" />
      <rect x="70" y="176" width="10" height="64" class="bp-thin" />
      <path d="M818 212 L842 214" class="bp-thin" />
      <path d="M736 140 L752 132 L756 156 L740 160 Z" class="bp-thin" />
      <circle cx="210" cy="300" r="46" />
      <circle cx="210" cy="300" r="20" class="bp-thin" />
      <circle cx="684" cy="300" r="46" />
      <circle cx="684" cy="300" r="20" class="bp-thin" />
    </g>

    <g class="bp-part" style="--i: 0">
      <path d="M96 42 L604 42 L626 60 M96 54 L604 54 M96 42 L96 66 M604 54 L604 64" />
      <path v-for="x in struts" :key="`s${x}`" :d="`M${x} 42 L${x} 54`" />
      <path d="M150 54 L150 68 M300 54 L300 66 M450 54 L450 65 M560 54 L560 64" />
    </g>
    <g class="bp-part" style="--i: 1">
      <path d="M92 54 L92 312 M118 54 L118 312" />
      <path v-for="y in rungs" :key="`r${y}`" :d="`M92 ${y} L118 ${y}`" />
    </g>
    <g class="bp-part" style="--i: 2">
      <path d="M276 306 L618 306 L618 316 L276 316 Z M310 300 L310 306 M447 300 L447 306 M584 300 L584 306" />
    </g>
    <g class="bp-part" style="--i: 3">
      <path d="M56 60 L56 290 M56 90 L70 90 M56 190 L70 190 M56 280 L70 280" />
      <path v-for="y in rungs" :key="`l${y}`" :d="`M50 ${y + 4} L56 ${y + 4}`" />
    </g>
    <g class="bp-part" style="--i: 4">
      <rect x="24" y="168" width="26" height="120" rx="10" />
      <path d="M50 228 L70 228 M37 168 L37 288" />
    </g>

    <g class="bp-dim">
      <path d="M210 368 L684 368 M210 360 L210 376 M684 360 L684 376" />
      <text x="447" y="390" text-anchor="middle">{{ wheelbase ? `Wheelbase · ${wheelbase}` : "Wheelbase" }}</text>
    </g>
  </svg>
</template>
