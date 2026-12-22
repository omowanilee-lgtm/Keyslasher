import { supabase } from "../Supabase/supabaseClient.js";
import { heroes, sprite } from "./Art.js";
const $ = (id) => document.getElementById(id);
const stages = ["Leicht", "Mittel", "Schwer", "Pro"];
const day = (offset = 0) =>
  new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
const key = "ks.guest.v1";
let player = JSON.parse(localStorage.getItem(key) || "null") || {
  nickname: "Gast",
  avatar: 0,
  unlocked: 1,
  best: [0, 0, 0, 0],
  wins: 0,
  streak: 0,
};
let stage = 1,
  busy = false,
  user = null,
  ready = false;
function render() {
  $("nickname").textContent = player.nickname;
  $("identity").textContent = user ? "SPIELERPROFIL" : "GASTSPIEL";
  $("account").hidden = !!user;
  $("logout").hidden = !user;
  const streak = [day(), day(-1)].includes(player.last_day) ? player.streak : 0;
  $("stats").textContent =
    "🔥 " +
    streak +
    (streak === 1 ? " Tag" : " Tage") +
    "  ·  " +
    player.wins +
    (player.wins === 1 ? " Sieg" : " Siege");
  $("avatar").innerHTML = $("hero").innerHTML = sprite(player.avatar);
  $("roster").innerHTML = heroes
    .map(
      (name, i) =>
        `<button aria-pressed="${player.avatar === i}">${sprite(i)}${name}</button>`,
    )
    .join("");
  $("levels").innerHTML = stages
    .map(
      (name, i) =>
        `<button aria-pressed="${stage === i + 1}" ${i >= player.unlocked ? "disabled" : ""}><b>${i >= player.unlocked ? "🔒" : "0" + (i + 1)}</b>${name}<em>${player.best[i] ? player.best[i] + " Pkt." : "—"}</em></button>`,
    )
    .join("");
  $("play").textContent = "LEVEL 0" + stage + "  ▶  SPIELEN";
  $("play").disabled = !ready || busy;
  $("info").textContent =
    (user ? "Cloud-Profil" : "Gastfortschritt nur in diesem Browser") +
    " · Gewinne täglich für deine Serie (UTC).";
  $("btn-next").hidden = stage === 4 || stage >= player.unlocked;
}
function lock(value) {
  busy = value;
  for (const id of [
    "play",
    "home",
    "btn-next",
    "btn-replay",
    "logout",
    "account",
  ])
    $(id).disabled = value || !ready;
}
async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args).single();
  if (error) throw error;
  return data;
}
async function saveProfile(avatar) {
  if (user)
    player = await rpc("ks_profile", { nick: player.nickname, hero: avatar });
  else {
    player.avatar = avatar;
    localStorage.setItem(key, JSON.stringify(player));
  }
}
export function getPlayerXP() { return (player.wins || 0) * 500; }
export async function win(hearts, arcadeScore) {
  const lvl = stage,
    score = lvl * 100 + 25 * hearts;
  lock(true);
  $("result").textContent = "Speichern …";
  try {
    if (user) {
      const rid = crypto.randomUUID();
      player = await rpc("ks_win", { rid, lvl, hearts });
    } else {
      if (player.last_day !== day())
        player.streak = player.last_day === day(-1) ? player.streak + 1 : 1;
      player.last_day = day();
      player.unlocked = Math.max(player.unlocked, Math.min(4, lvl + 1));
      player.best[lvl - 1] = Math.max(score, player.best[lvl - 1]);
      player.wins++;
      localStorage.setItem(key, JSON.stringify(player));
    }
    render();
    $("result").textContent =
      arcadeScore + " Arcade-Punkte · " + score + " Profil-Punkte · Serie: " + player.streak + " 🔥";
  } catch (e) {
    $("result").textContent = "Speichern fehlgeschlagen: " + e.message;
  } finally {
    lock(false);
  }
}
export function advance() {
  if (busy || stage >= player.unlocked) return false;
  stage++;
  render();
  $("difficulty-select").selectedIndex = stage - 1;
  return true;
}
export async function lobby(game) {
  $("account").onclick = () => $("auth").showModal();
  $("close").onclick = () => $("auth").close();
  $("logout").onclick = async () => {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) $("info").textContent = error.message;
    else location.reload();
  };
  $("credentials").onsubmit = async (e) => {
    e.preventDefault();
    const signup = e.submitter?.value === "signup";
    const nickname = $("nick").value.trim();
    if (signup && !nickname) {
      $("message").textContent = "Bitte Spielernamen eingeben.";
      return;
    }
    const input = {
      email: $("email").value.trim(),
      password: $("password").value,
    };
    $("message").textContent = "Bitte warten …";
    const controls = e.target.querySelectorAll("button");
    controls.forEach((b) => (b.disabled = true));
    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({
            ...input,
            options: { data: { nickname, avatar: player.avatar } },
          })
        : await supabase.auth.signInWithPassword(input);
      if (error) throw error;
      if (data.session) location.reload();
      else
        $("message").textContent =
          "Bestätige deine E-Mail und melde dich danach an.";
    } catch (err) {
      $("message").textContent = err.message;
    } finally {
      controls.forEach((b) => (b.disabled = false));
      $("password").value = "";
    }
  };
  $("levels").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled || busy) return;
    stage = [...$("levels").children].indexOf(b) + 1;
    render();
  };
  $("roster").onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b || busy) return;
    lock(true);
    try {
      await saveProfile([...$("roster").children].indexOf(b));
      render();
    } catch (err) {
      $("info").textContent = err.message;
    } finally {
      lock(false);
    }
  };
  $("home").onclick = () => location.reload();
  $("play").onclick = () => {
    $("lobby").hidden = true;
    $("arena").hidden = false;
    $("difficulty-select").selectedIndex = stage - 1;
    $("difficulty-select").disabled = true;
    game.initMIDI();
    game.startLevel();
  };
  lock(true);
  render();
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    user = session?.user;
    supabase.auth.onAuthStateChange((event, next) => {
      if (ready && next?.user?.id !== user?.id) location.reload();
    });
    if (user) {
      const { data, error } = await supabase
        .from("ks_players")
        .select("*")
        .eq("player", user.id)
        .maybeSingle();
      if (error) throw error;
      player =
        data ||
        (await rpc("ks_profile", {
          nick:
            String(user.user_metadata.nickname || "Player")
              .trim()
              .slice(0, 24) || "Player",
          hero: [0, 1, 2, 3].includes(user.user_metadata.avatar)
            ? user.user_metadata.avatar
            : 0,
        }));
    }
    stage = player.unlocked;
    ready = true;
    render();
    lock(false);
  } catch (err) {
    $("info").textContent =
      "Cloud-Profil nicht verfügbar. Supabase-Einrichtung prüfen. " +
      err.message;
    $("logout").hidden = false;
    $("logout").disabled = false;
    $("account").hidden = true;
  }
}
