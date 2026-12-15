<script setup>
import GameHeader from "./../GameHeader.vue";
import MidiControls from "./MidiControls.vue";
import GameHud from "./GameHud.vue";
import BattleStage from "./BattleStage.vue";
import VirtualPiano from "./VirtualPiano.vue";
</script>

<template>
  <section id="arena" hidden>
    <button id="home">‹ Hauptmenü</button>
    <GameHeader arena><MidiControls /></GameHeader>
    <main class="flex-1 max-w-5xl w-full mx-auto p-4 flex flex-col gap-4">
      <GameHud />
      <BattleStage />
      <VirtualPiano />
    </main>
  </section>
</template>
