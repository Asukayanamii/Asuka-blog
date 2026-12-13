<template>
  <div
    class="tactical-frame"
    :class="[
      `chamfer-size-${chamfer}`,
      { 'is-interactive': interactive, 'is-active': active },
    ]"
  >
    <div class="tactical-frame-body">
      <span v-if="interactive || active" class="frame-led" aria-hidden="true"></span>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    chamfer?: 'sm' | 'md' | 'lg'
    interactive?: boolean
    active?: boolean
  }>(),
  {
    chamfer: 'md',
    interactive: false,
    active: false,
  },
)
</script>

<style scoped>
.tactical-frame {
  position: relative;
  padding: 1px;
  background: var(--border-hairline);
  transition:
    background-color var(--dur-ui) var(--ease-snap),
    transform var(--dur-ui) var(--ease-snap),
    filter var(--dur-ui) var(--ease-snap);
}

.tactical-frame-body {
  position: relative;
  height: 100%;
  background: var(--bg-surface);
  transition: background-color var(--dur-ui) var(--ease-snap);
}

.chamfer-size-sm,
.chamfer-size-sm .tactical-frame-body {
  clip-path: polygon(
    0 0,
    calc(100% - var(--chamfer-sm)) 0,
    100% var(--chamfer-sm),
    100% 100%,
    var(--chamfer-sm) 100%,
    0 calc(100% - var(--chamfer-sm))
  );
}

.chamfer-size-md,
.chamfer-size-md .tactical-frame-body {
  clip-path: polygon(
    0 0,
    calc(100% - var(--chamfer-md)) 0,
    100% var(--chamfer-md),
    100% 100%,
    var(--chamfer-md) 100%,
    0 calc(100% - var(--chamfer-md))
  );
}

.chamfer-size-lg,
.chamfer-size-lg .tactical-frame-body {
  clip-path: polygon(
    0 0,
    calc(100% - var(--chamfer-lg)) 0,
    100% var(--chamfer-lg),
    100% 100%,
    var(--chamfer-lg) 100%,
    0 calc(100% - var(--chamfer-lg))
  );
}

.is-interactive:hover {
  background: var(--border-accent);
  transform: translateY(-3px);
}

.is-interactive:hover .tactical-frame-body {
  background: var(--bg-elevated);
}

.is-active {
  background: var(--eva-red);
}

.frame-led {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 3;
  width: 5px;
  height: 5px;
  background: var(--border-strong);
  transition:
    background-color var(--dur-micro) var(--ease-snap),
    box-shadow var(--dur-micro) var(--ease-snap);
}

.is-interactive:hover .frame-led,
.is-active .frame-led {
  background: var(--eva-orange);
  box-shadow: 0 0 8px var(--eva-orange);
}
</style>
