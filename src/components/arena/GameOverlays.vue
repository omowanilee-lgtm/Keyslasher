<template>
  <!-- Start Screen -->
  <div
    id="start-screen"
    class="absolute inset-0 bg-black/90 z-30 flex flex-col items-center justify-center p-6 text-center"
  >
    <h2
      class="text-2xl sm:text-3xl font-extrabold text-amber-400 mb-4 drop-shadow-[0_3px_0_rgba(239,68,68,1)]"
    >
      BEREIT?
    </h2>
    <p
      class="text-slate-300 text-[10px] sm:text-xs max-w-md mb-6 leading-relaxed"
    >
      Spiele mit MIDI, Touch oder den Tasten A W S E D F T G Z H U J.
    </p>
    <button
      id="btn-start"
      class="bg-red-600 hover:bg-red-500 border-2 border-amber-400 text-white px-8 py-4 rounded shadow-[0_4px_0_rgba(180,8,8,1)] hover:translate-y-1 transition-all"
    >
      START
    </button>
  </div>

  <!-- Pause Screen -->
  <div
    id="pause-screen"
    class="absolute inset-0 bg-black/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center hidden"
  >
    <h2
      class="text-3xl sm:text-4xl font-extrabold text-amber-400 mb-4 drop-shadow-[0_4px_0_rgba(0,0,0,1)]"
    >
      PAUSED
    </h2>
    <p class="text-slate-300 text-[10px] mb-6">
      Drücke [P] oder den Button zum Fortfahren
    </p>
    <button
      id="btn-resume"
      class="bg-amber-500 hover:bg-amber-400 border-2 border-amber-300 text-black px-6 py-3 rounded text-xs font-bold shadow-lg"
    >
      RESUME GAME
    </button>
  </div>

  <!-- Game Over Screen -->
  <div
    id="game-over-screen"
    class="absolute inset-0 bg-red-950/95 z-30 flex flex-col items-center justify-center p-6 text-center hidden"
  >
    <h2
      class="text-3xl sm:text-4xl font-extrabold text-red-500 mb-2 drop-shadow-[0_4px_0_rgba(0,0,0,1)]"
    >
      K.O.
    </h2>
    <p id="game-over-reason" class="text-slate-300 text-[10px] mb-6">
      YOU LOSE
    </p>
    <button
      id="btn-restart"
      class="bg-slate-800 hover:bg-slate-700 border-2 border-white text-white px-6 py-3 rounded text-xs"
    >
      CONTINUE?
    </button>
  </div>

  <!-- Level Complete Screen -->
  <div
    id="level-complete-screen"
    class="absolute inset-0 bg-amber-950/95 z-30 flex flex-col items-center justify-center p-6 text-center hidden"
  >
    <h2
      class="text-3xl sm:text-4xl font-extrabold text-amber-400 mb-2 drop-shadow-[0_4px_0_rgba(0,0,0,1)]"
    >
      SIEG! 🏆
    </h2>
    <p id="result" class="text-xs mb-3" role="status"></p>
    <p class="text-slate-300 text-[10px] mb-6">LEVEL GESCHAFFT!</p>
    <div class="flex gap-4">
      <button
        id="btn-replay"
        class="bg-slate-800 hover:bg-slate-700 border border-slate-500 text-white px-4 py-2 text-[10px]"
      >
        NOCHMAL
      </button>
      <button
        id="btn-next"
        class="bg-amber-500 hover:bg-amber-400 border-2 border-amber-300 text-black px-6 py-2 text-[10px] font-bold"
      >
        WEITER
      </button>
    </div>
  </div>
</template>
