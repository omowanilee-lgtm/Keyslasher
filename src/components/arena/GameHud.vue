<template>
  <!-- ARCADE HUD -->
  <div
    class="bg-slate-900/90 border-4 border-slate-800 p-3 rounded-lg flex justify-between items-center relative overflow-hidden shadow-2xl"
  >
    <!-- Player 1 Lives -->
    <div class="flex flex-col gap-1 w-1/3">
      <span class="text-[10px] text-cyan-400">P1: KEY KNIGHT</span>
      <div id="lives-display" class="text-lg sm:text-xl tracking-widest">
        ❤️❤️❤️
      </div>
    </div>

    <!-- Timers & Pause Button -->
    <div class="flex flex-col items-center z-10">
      <div class="text-[8px] text-amber-400 uppercase mb-1">STAGE TIME</div>
      <div
        id="level-timer"
        class="text-xl sm:text-2xl font-bold text-amber-400 drop-shadow-[0_2px_0_rgba(0,0,0,1)]"
      >
        03:00
      </div>
      <div id="chord-timer" class="text-xs text-red-400 mt-1">30s</div>
      <button
        id="btn-pause-hud"
        class="mt-2 bg-amber-500 hover:bg-amber-400 text-black border border-amber-300 px-3 py-1 rounded text-[8px] font-bold"
      >
        ⏸ PAUSE [P]
      </button>
    </div>

    <!-- Difficulty Selector (Changes Levels & Chords dynamically) -->
    <div class="flex flex-col items-end gap-1 w-1/3 text-right">
      <span class="text-[10px] text-red-500">DIFFICULTY:</span>
      <select
        id="difficulty-select"
        class="bg-black border border-amber-500 text-[10px] text-amber-400 p-1.5 rounded focus:outline-none cursor-pointer"
      >
        <option value="Beginner">EASY (Triads / 30s)</option>
        <option value="Intermediate">MEDIUM (7th Chords / 20s)</option>
        <option value="Advanced">HARD (9th/13th / 10s)</option>
        <option value="Pro">PRO (Extended Chords / 5s)</option>
      </select>
    </div>
  </div>
</template>
