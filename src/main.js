import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");

// Die Spielskripte greifen beim Start direkt auf die gerenderten Elemente zu.
import("../Code/Script/KEYSLASH.js");
