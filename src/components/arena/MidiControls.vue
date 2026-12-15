<template>
  <div
    class="flex items-center gap-2 bg-black/80 p-2 rounded-lg border border-slate-700"
  >
    <span class="text-[9px] text-amber-400 uppercase">MIDI Port:</span>
    <select
      id="midi-input-select"
      class="bg-slate-900 border border-amber-500/50 text-[9px] text-cyan-300 p-1.5 rounded focus:outline-none max-w-[220px] truncate"
    >
      <option value="">Suche MIDI-Geräte...</option>
    </select>
    <button
      id="btn-reconnect-midi"
      class="bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2 py-1.5 rounded text-[8px] text-amber-400"
    >
      🔄 Scan
    </button>
    <div
      class="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[9px]"
    >
      <div
        id="midi-status-dot"
        class="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse"
      ></div>
      <span id="midi-status-text" class="text-slate-400 text-[8px]"
        >Suche...</span
      >
    </div>
  </div>
</template>
