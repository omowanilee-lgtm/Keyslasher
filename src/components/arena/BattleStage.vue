<script setup>
import GameOverlays from "./GameOverlays.vue";
</script>

<template>
  <div
    id="battle-stage"
    class="relative h-72 sm:h-80 bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-950 rounded-xl border-4 border-amber-500/80 overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.2)] flex flex-col justify-between"
  >
    <!-- Wrong Note Overlay -->
    <div
      id="wrong-note-overlay"
      class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none hidden"
    >
      <span
        class="text-red-500 text-8xl font-black drop-shadow-[0_0_20px_rgba(239,68,68,0.9)]"
      >
        ✕
      </span>
    </div>

    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none"
    ></div>

    <!-- Target Chord Display -->
    <div class="absolute top-4 left-1/2 -translate-x-1/2 z-20 text-center">
      <div class="text-[9px] text-amber-400 tracking-widest mb-1 uppercase">
        COMBO COMMAND
      </div>
      <div
        id="target-chord-display"
        class="text-xl sm:text-3xl font-black text-amber-300 bg-black/80 border-2 border-amber-500 px-6 py-2 rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.5)]"
      >
        READY?
      </div>
    </div>

    <!-- Stage Floor & Fighters -->
    <div
      class="relative flex-1 w-full flex items-end justify-between px-8 sm:px-16 pb-6"
    >
      <div
        class="absolute bottom-4 left-0 right-0 h-3 bg-slate-800 border-t-2 border-amber-500/50"
      ></div>

      <div
        id="avatar"
        class="relative z-10 text-6xl sm:text-7xl fighter-idle transition-all duration-300"
      >
        🥋
      </div>

      <div
        id="obstacle"
        class="relative z-10 text-6xl sm:text-7xl fighter-idle transition-all duration-300"
      >
        🪵
      </div>
    </div>

    <!-- Live Input Note Display -->
    <div
      class="bg-black/90 p-2 text-center border-t-2 border-slate-800 text-[10px] text-cyan-400 flex justify-center items-center gap-2 z-10"
    >
      <span class="text-slate-400">INPUT:</span>
      <span id="played-notes-display" class="font-bold min-h-[1.25rem]">-</span>
    </div>

    <GameOverlays />
  </div>
</template>
