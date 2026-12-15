<script setup>
import GameHeader from "./../GameHeader.vue";
import PlayerProfile from "./PlayerProfile.vue";
import AuthDialog from "./AuthDialog.vue";
</script>

<template>
  <section id="lobby">
    <GameHeader>
      <button id="account">Anmelden</button>
      <button id="logout" hidden>Abmelden</button>
    </GameHeader>
    <div class="max-w-5xl w-full mx-auto p-4 flex flex-col gap-4">
      <PlayerProfile />
      <div class="grid md:grid-cols-2 gap-4">
        <section class="panel">
          <h2>Dein Avatar</h2>
          <div id="roster"></div>
        </section>
        <section class="panel">
          <h2>Deine Reise</h2>
          <div id="levels"></div>
        </section>
      </div>
      <button id="play" disabled>Laden …</button>
      <p id="info" role="status"></p>
    </div>
    <AuthDialog />
  </section>
</template>
