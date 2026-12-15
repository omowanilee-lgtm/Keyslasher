<template>
  <dialog id="auth">
    <button id="close" aria-label="Schließen">×</button>
    <form id="credentials">
      <h2>Spielerkonto</h2>
      <p style="font-size: 13px; margin: 12px 0">
        Gastfortschritt bleibt lokal. Dein Konto hat einen eigenen Spielstand.
      </p>
      <label
        >Spielername<input
          id="nick"
          maxlength="24"
          autocomplete="nickname"
          placeholder="Nur bei Registrierung"
      /></label>
      <label
        >E-Mail<input id="email" type="email" autocomplete="email" required
      /></label>
      <label
        >Passwort<input
          id="password"
          type="password"
          autocomplete="current-password"
          required
      /></label>
      <button class="gold">Anmelden</button
      ><button value="signup">Registrieren</button>
      <p id="message" role="status"></p>
    </form>
  </dialog>
</template>
