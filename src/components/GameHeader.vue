<script setup>
defineProps({ arena: Boolean });
</script>
<template>
  <header
    :class="{ 'flex-wrap': arena }"
    class="bg-slate-900 border-b-4 border-amber-500 p-4 flex justify-between items-center gap-4 shadow-2xl"
  >
    <div>
      <component
        :is="arena ? 'h1' : 'div'"
        class="text-xl sm:text-2xl font-black tracking-widest text-amber-400 drop-shadow-[0_4px_0_rgba(0,0,0,1)]"
      >
        KEY<span class="text-red-500">SLASHER</span>
        <span class="text-xs text-cyan-400 block sm:inline">2D FIGHTER</span>
      </component>
    </div>
    <slot />
  </header>
</template>
