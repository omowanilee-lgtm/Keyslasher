import { getChordDatabase, NOTE_NAMES } from "./ChordDatabase.js";

import { lobby, advance, win, getPlayerXP } from "./Lobby.js";
let CHORD_DATABASE;

class SoundEngine {
  constructor() {
    this.audioContext = null;
    this.activeSounds = new Map();
    this.piano = null;
    this.loading = null;
    this.preload();
  }

  preload() {
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        this.audioContext ||= new AudioContext();
        const { default: Soundfont } = await import(
          /* @vite-ignore */ "https://cdn.jsdelivr.net/npm/soundfont-player@0.12.0/+esm"
        );
        this.piano = await Soundfont.instrument(
          this.audioContext, "acoustic_grand_piano",
          { soundfont: "MusyngKite", format: "mp3" }
        );
      } catch (error) {
        console.warn("Piano samples unavailable; using fallback sound.", error);
      }
    })();
    return this.loading;
  }

  initialize() {
    this.audioContext ||= new AudioContext();
    if (this.audioContext.state === "suspended") {
      this.audioContext.resume().catch(console.warn);
    }
    this.preload();
  }

  noteOn(midiNote) {
    this.initialize();
    this.noteOff(midiNote);
    const now = this.audioContext.currentTime;
    if (this.piano) {
      const voice = this.piano.play(midiNote, now, { gain: 0.35, release: 0.25 });
      if (voice) this.activeSounds.set(midiNote, { voice });
      return;
    }
    const oscillator = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = 440 * Math.pow(2, (midiNote - 69) / 12);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    oscillator.connect(gain);
    gain.connect(this.audioContext.destination);
    oscillator.start();
    this.activeSounds.set(midiNote, { oscillator, gain });
  }

  noteOff(midiNote) {
    const sound = this.activeSounds.get(midiNote);
    if (!sound) return;
    const now = this.audioContext.currentTime;
    if (sound.voice) {
      sound.voice.stop(now);
    } else {
      sound.gain.gain.cancelScheduledValues(now);
      sound.gain.gain.setTargetAtTime(0, now, 0.03);
      sound.oscillator.stop(now + 0.15);
    }
    this.activeSounds.delete(midiNote);
  }
}

class KeySlasherGame {
  constructor() {
    this.soundEngine = new SoundEngine();

    this.elWrongNoteOverlay = document.getElementById("wrong-note-overlay"); //Wrong note overlay
    this.wrongNoteTimer = null;

    this.activeDifficulty = "Beginner";
    this.lives = 3;
    this.totalObstacles = 5;
    this.currentObstacleIndex = 0;
    this.levelTimeRemaining = 180;
    this.chordTimeRemaining = 30;
    this.isPaused = false;
    this.gameStarted = false;

    this.levelTimerInterval = null;
    this.chordTimerInterval = null;

    this.currentChordSequence = [];
    this.activeTargetChord = null;
    this.activeNotes = new Set();

    this.midiAccess = null;
    this.selectedMidiInput = null;
    this.midiRequestInProgress = false;

    // DOM Elements
    this.elLives = document.getElementById("lives-display");
    this.elLevelTimer = document.getElementById("level-timer");
    this.elChordTimer = document.getElementById("chord-timer");
    this.elTargetChord = document.getElementById("target-chord-display");
    this.elPlayedNotes = document.getElementById("played-notes-display");
    this.elAvatar = document.getElementById("avatar");
    this.elObstacle = document.getElementById("obstacle");
    this.elDifficultySelect = document.getElementById("difficulty-select");
    this.elMidiSelect = document.getElementById("midi-input-select");

    this.elStartScreen = document.getElementById("start-screen");
    this.elPauseScreen = document.getElementById("pause-screen");
    this.elGameOverScreen = document.getElementById("game-over-screen");
    this.elLevelCompleteScreen = document.getElementById(
      "level-complete-screen",
    );
    this.elGameOverReason = document.getElementById("game-over-reason");

    this.resetStats();
    this.initUIEventListeners();
    this.initVirtualPiano();

  }

  resetStats() {
    this.score = 0;
    this.combo = 0;
    this.correctNotes = 0;
    this.wrongNotes = 0;
    this.missed = 0;
    this.completedChords = 0;
    this.baseXP = getPlayerXP();
    this.updateStats();
  }

  updateStats() {
    const total = this.correctNotes + this.wrongNotes;
    const xp = this.baseXP + Math.floor(500 * this.completedChords / Math.max(1, this.totalObstacles));
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    set("ks-score", String(this.score).padStart(6, "0"));
    set("ks-combo", "x" + this.combo);
    set("ks-accuracy", total ? Math.round(100 * this.correctNotes / total) + "%" : "—");
    set("ks-xp", xp + " / Lv." + (1 + Math.floor(xp / 500)));
    set("ks-progress-label", this.completedChords + "/" + this.totalObstacles);
    set("ks-correct", "CORRECT: " + this.correctNotes);
    set("ks-wrong", "WRONG: " + this.wrongNotes);
    set("ks-missed", "MISSED: " + this.missed);
    const bar = document.getElementById("ks-progress");
    if (bar) { bar.max = Math.max(1, this.totalObstacles); bar.value = this.completedChords; }
  }

  showWrongNote() {
    this.elWrongNoteOverlay.classList.remove("hidden");

    clearTimeout(this.wrongNoteTimer);

    this.wrongNoteTimer = setTimeout(() => {
      this.elWrongNoteOverlay.classList.add("hidden");
    }, 500);
  }

  async initMIDI() {
    if (this.midiRequestInProgress) return;

    if (!window.isSecureContext) {
      this.setMidiStatus(
        "HTTPS erforderlich",
        "bg-red-500",
        "MIDI-Zugriff erfordert HTTPS oder localhost. Öffne die Seite nicht direkt als file://-Datei.",
      );
      this.elMidiSelect.innerHTML =
        '<option value="">HTTPS oder localhost erforderlich</option>';
      return;
    }

    if (!navigator.requestMIDIAccess) {
      this.setMidiStatus(
        "Nicht unterstützt",
        "bg-red-500",
        "Web MIDI wird von diesem Browser nicht unterstützt. Versuche Chrome oder Edge.",
      );
      this.elMidiSelect.innerHTML =
        '<option value="">Browser unterstützt kein Web MIDI</option>';
      return;
    }

    if (this.midiAccess) {
      this.updateMidiDeviceList();
      return;
    }

    this.midiRequestInProgress = true;
    this.setMidiStatus("Suche...", "bg-yellow-500 animate-pulse");
    this.elMidiSelect.innerHTML =
      '<option value="">MIDI-Geräte werden gesucht...</option>';

    try {
      const midiAccess = await navigator.requestMIDIAccess({ sysex: false });
      this.midiAccess = midiAccess;
      midiAccess.onstatechange = () => this.updateMidiDeviceList();
      this.updateMidiDeviceList();
    } catch (err) {
      console.warn("MIDI-Zugriffsfehler:", err);
      const permissionDenied =
        err.name === "NotAllowedError" || err.name === "SecurityError";
      const message = permissionDenied
        ? "MIDI-Zugriff blockiert. Erlaube MIDI in den Website-Berechtigungen und drücke Scan."
        : `MIDI-Zugriff fehlgeschlagen: ${err.message || err.name}`;
      this.setMidiStatus(
        permissionDenied ? "Blockiert" : "Fehler",
        "bg-red-500",
        message,
      );
      this.elMidiSelect.innerHTML =
        '<option value="">Zugriff blockiert – Berechtigung prüfen</option>';
    } finally {
      this.midiRequestInProgress = false;
    }
  }

  setMidiStatus(label, dotClasses, details = "") {
    const dot = document.getElementById("midi-status-dot");
    const text = document.getElementById("midi-status-text");
    dot.className = `w-2.5 h-2.5 rounded-full ${dotClasses}`;
    text.innerText = label;
    text.title = details;
  }



  updateMidiDeviceList() {
    if (!this.midiAccess) return;

    const inputs = Array.from(this.midiAccess.inputs.values()).filter(
      (input) => input.state === "connected",
    );
    const previousSelection = this.elMidiSelect.value;
    this.elMidiSelect.innerHTML = "";

    if (inputs.length === 0) {
      this.setMidiStatus(
        "Kein Gerät",
        "bg-yellow-500 animate-pulse",
        "Schließe ein MIDI-Gerät an und drücke Scan. Prüfe auch, ob das Gerät erkannt wird und sein Treiber installiert ist.",
      );
      this.elMidiSelect.innerHTML =
        '<option value="">Kein Gerät gefunden – anschließen und Scan</option>';
      if (this.selectedMidiInput) {
        this.selectedMidiInput.onmidimessage = null;
      }
      this.selectedMidiInput = null;
      return;
    }

    inputs.forEach((input) => {
      const option = document.createElement("option");
      option.value = input.id;
      option.innerText = input.name || `MIDI Input (${input.id})`;
      this.elMidiSelect.appendChild(option);
    });

    if (inputs.some((input) => input.id === previousSelection)) {
      this.elMidiSelect.value = previousSelection;
    } else {
      this.elMidiSelect.value = inputs[0].id;
    }

    this.connectSelectedMidiDevice();
  }

  connectSelectedMidiDevice() {
    const selectedId = this.elMidiSelect.value;

    if (this.selectedMidiInput) {
      this.selectedMidiInput.onmidimessage = null;
    }

    if (!selectedId || !this.midiAccess) {
      this.selectedMidiInput = null;
      return;
    }

    const input = this.midiAccess.inputs.get(selectedId);
    if (input && input.state === "connected") {
      this.selectedMidiInput = input;
      this.selectedMidiInput.onmidimessage = this.handleMIDIMessage.bind(this);
      this.setMidiStatus(
        "Aktiv",
        "bg-emerald-500",
        `Verbunden mit ${input.name || "MIDI Input"}.`,
      );
    } else {
      this.selectedMidiInput = null;
      this.setMidiStatus(
        "Fehler",
        "bg-red-500",
        "Das ausgewählte MIDI-Gerät ist nicht mehr verfügbar. Drücke Scan.",
      );
    }
  }

  handleMIDIMessage(event) {
    if (this.isPaused) return;

    const [status, note, velocity] = event.data;
    const command = status & 0xf0;

    // MIDI key pressed
    if (command === 0x90 && velocity > 0) {
      this.soundEngine.noteOn(note);
      this.notePressed(note);
    }

    // MIDI key released
    else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
      this.soundEngine.noteOff(note);
      this.noteReleased(note);
    }
  }

  notePressed(midiNote) {
    if (this.isPaused) return;

    if (this.activeNotes.has(midiNote)) return;
    this.activeNotes.add(midiNote);
    this.updatePianoKeysUI(midiNote, true);

    if (!this.gameStarted || !this.activeTargetChord) return;

    const playedPitchClass = midiNote % 12;
    const targetPitchClasses = [...this.activeTargetChord.pitchClasses];

    if (!targetPitchClasses.includes(playedPitchClass)) {
      this.wrongNotes++;
      this.combo = 0;
      this.showWrongNote();
    } else {
      this.correctNotes++;
    }
    this.updateStats();

    this.evaluateInput();
  }

  noteReleased(midiNote) {
    if (this.isPaused) return;
    this.activeNotes.delete(midiNote);
    this.updatePianoKeysUI(midiNote, false);
    this.evaluateInput();
  }

  getActivePitchClasses() {
    const pitchClasses = new Set();
    this.activeNotes.forEach((note) => {
      pitchClasses.add(note % 12);
    });
    return Array.from(pitchClasses).sort((a, b) => a - b);
  }

  evaluateInput() {
    const activePitchClasses = this.getActivePitchClasses();
    const noteNames = activePitchClasses.map((pc) => NOTE_NAMES[pc]);
    this.elPlayedNotes.innerText =
      noteNames.length > 0 ? noteNames.join(" - ") : "-";

    if (!this.gameStarted || this.isPaused || !this.activeTargetChord || activePitchClasses.length === 0) return;

    const target = [...this.activeTargetChord.pitchClasses].sort(
      (a, b) => a - b,
    );

    const isMatch =
      target.length === activePitchClasses.length &&
      target.every((val, idx) => val === activePitchClasses[idx]);

    if (isMatch) {
      this.handleCorrectChord();
    }
  }

  handleCorrectChord() {
    this.combo++;
    this.score += 100 * this.combo;
    this.completedChords++;
    this.updateStats();
    this.activeTargetChord = null;
    clearInterval(this.chordTimerInterval);
    const round = this.round;
    this.activeNotes.clear();
    this.clearPianoHighlights();

    this.elAvatar.classList.remove("fighter-idle");
    this.elAvatar.classList.add("fighter-slash");

    setTimeout(() => {
      this.elObstacle.classList.add("scale-0", "opacity-0");
    }, 150);

    setTimeout(() => {
      this.elAvatar.classList.remove("fighter-slash");
      this.elAvatar.classList.add("fighter-idle");

      if (!this.gameStarted || round !== this.round) return;
      this.currentObstacleIndex++;

      if (this.currentObstacleIndex >= this.totalObstacles) {
        this.completeLevel();
      } else {
        this.loadNextChord();
        this.elObstacle.classList.remove("scale-0", "opacity-0");
      }
    }, 400);
  }

  handleWrongAttempt(reason) {
    this.combo = 0;
    if (reason === "timeout") this.missed++;
    this.updateStats();
    this.lives--;
    this.updateLivesUI();

    this.elAvatar.classList.remove("fighter-idle");
    this.elAvatar.classList.add("fighter-hit");

    setTimeout(() => {
      this.elAvatar.classList.remove("fighter-hit");
      this.elAvatar.classList.add("fighter-idle");
    }, 400);

    if (this.lives <= 0) {
      this.triggerGameOver("K.O. - OUT OF LIVES!");
    } else if (reason === "timeout") {
      this.resetChordTimer();
    }
  }

  // Dynamically switch levels/difficulty during or before play
  setDifficulty(newDifficulty) {
    this.activeDifficulty = newDifficulty;
    this.elDifficultySelect.value = newDifficulty;
    const diffConfig = CHORD_DATABASE[this.activeDifficulty];

    this.currentChordSequence = [...diffConfig.chords].sort(
      () => Math.random() - 0.5,
    );
    this.totalObstacles = this.currentChordSequence.length;

    if (this.gameStarted) {
      this.currentObstacleIndex = 0;
      this.loadNextChord();
    }
  }

  togglePause() {
    if (!this.gameStarted) return;

    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.stopAllTimers();
      this.elPauseScreen.classList.remove("hidden");
    } else {
      this.elPauseScreen.classList.add("hidden");
      this.resumeTimers();
    }
  }

  startLevel() {
    this.round = Symbol();
    this.activeNotes.clear();
    this.clearPianoHighlights();
    this.elLevelTimer.innerText="03:00";
    this.soundEngine.initialize();
    this.setDifficulty(this.elDifficultySelect.value);
    this.lives = 3;
    this.currentObstacleIndex = 0;
    this.resetStats();
    this.levelTimeRemaining = 180;
    this.isPaused = false;
    this.gameStarted = true;

    this.updateLivesUI();
    this.elObstacle.classList.remove("scale-0", "opacity-0");
    this.elStartScreen.classList.add("hidden");
    this.elPauseScreen.classList.add("hidden");
    this.elGameOverScreen.classList.add("hidden");
    this.elLevelCompleteScreen.classList.add("hidden");

    this.startLevelTimer();
    this.loadNextChord();

    clearTimeout(this.wrongNoteTimer);
    this.elWrongNoteOverlay.classList.add("hidden");
  }

  loadNextChord() {
    this.activeTargetChord =
      this.currentChordSequence[this.currentObstacleIndex];
    this.elTargetChord.innerText = this.activeTargetChord.name;
    this.resetChordTimer();
  }

  startLevelTimer() {
    if (this.levelTimerInterval) clearInterval(this.levelTimerInterval);

    this.levelTimerInterval = setInterval(() => {
      if (this.isPaused) return;

      this.levelTimeRemaining--;
      const mins = Math.floor(this.levelTimeRemaining / 60)
        .toString()
        .padStart(2, "0");
      const secs = (this.levelTimeRemaining % 60).toString().padStart(2, "0");
      this.elLevelTimer.innerText = `${mins}:${secs}`;

      if (this.levelTimeRemaining <= 0) {
        this.triggerGameOver("TIME OVER!");
      }
    }, 1000);
  }

  resetChordTimer() {
    if (this.chordTimerInterval) clearInterval(this.chordTimerInterval);

    const maxTime = CHORD_DATABASE[this.activeDifficulty].timePerChord;
    this.chordTimeRemaining = maxTime;
    this.elChordTimer.innerText = `${this.chordTimeRemaining}s`;

    this.chordTimerInterval = setInterval(() => {
      if (this.isPaused) return;

      this.chordTimeRemaining--;
      this.elChordTimer.innerText = `${this.chordTimeRemaining}s`;

      if (this.chordTimeRemaining <= 0) {
        this.handleWrongAttempt("timeout");
      }
    }, 1000);
  }

  resumeTimers() {
    this.startLevelTimer();
    if (!this.activeTargetChord) return;

    if (this.chordTimerInterval) clearInterval(this.chordTimerInterval);
    this.chordTimerInterval = setInterval(() => {
      if (this.isPaused) return;

      this.chordTimeRemaining--;
      this.elChordTimer.innerText = `${this.chordTimeRemaining}s`;

      if (this.chordTimeRemaining <= 0) {
        this.handleWrongAttempt("timeout");
      }
    }, 1000);
  }

  stopAllTimers() {
    if (this.levelTimerInterval) clearInterval(this.levelTimerInterval);
    if (this.chordTimerInterval) clearInterval(this.chordTimerInterval);
  }

  triggerGameOver(reason) {
    this.gameStarted = false;
    this.stopAllTimers();
    this.elGameOverReason.innerText = reason;
    this.elGameOverScreen.classList.remove("hidden");
  }

  completeLevel() {
    this.gameStarted = false;
    this.stopAllTimers();
    this.elLevelCompleteScreen.classList.remove("hidden");
    win(this.lives, this.score);
  }

  updateLivesUI() {
    const hearts = ["🖤 🖤 🖤", "❤️ 🖤 🖤", "❤️ ❤️ 🖤", "❤️ ❤️ ❤️"];
    this.elLives.innerText = hearts[Math.max(0, this.lives)];
  }

  initVirtualPiano() {
    const pianoContainer = document.getElementById("virtual-piano");
    pianoContainer.innerHTML = "";

    for (let midi = 48; midi <= 71; midi++) {
      const isBlack = [1, 3, 6, 8, 10].includes(midi % 12);
      const key = document.createElement("button");
      key.dataset.midi = midi.toString();

      if (isBlack) {
        key.className =
          "piano-key bg-slate-900 text-slate-400 h-16 w-5 -mx-2.5 z-10 rounded-b border border-slate-700 text-[8px] flex items-end justify-center pb-1";
      } else {
        key.className =
          "piano-key bg-slate-200 text-slate-800 h-24 w-7 rounded-b border border-slate-400 text-[9px] flex items-end justify-center pb-1 font-bold";
      }

      key.innerText = NOTE_NAMES[midi % 12];

      key.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        key.setPointerCapture(event.pointerId);

        this.soundEngine.noteOn(midi);
        this.notePressed(midi);
      });

      key.addEventListener("pointerup", () => {
        this.soundEngine.noteOff(midi);
        this.noteReleased(midi);
      });

      key.addEventListener("pointercancel", () => {
        this.soundEngine.noteOff(midi);
        this.noteReleased(midi);
      });

      pianoContainer.appendChild(key);
    }
  }

  updatePianoKeysUI(midiNote, active) {
    const key = document.querySelector(`[data-midi="${midiNote}"]`);
    if (key) {
      if (active) key.classList.add("active");
      else key.classList.remove("active");
    }
  }

  clearPianoHighlights() {
    document
      .querySelectorAll(".piano-key")
      .forEach((k) => k.classList.remove("active"));
  }

  initUIEventListeners() {
    document
      .getElementById("btn-start")
      .addEventListener("click", () => this.startLevel());
    document
      .getElementById("btn-restart")
      .addEventListener("click", () => this.startLevel());
    document
      .getElementById("btn-replay")
      .addEventListener("click", () => this.startLevel());

    document
      .getElementById("btn-pause-hud")
      .addEventListener("click", () => this.togglePause());
    document
      .getElementById("btn-resume")
      .addEventListener("click", () => this.togglePause());

    // MIDI listeners
    this.elMidiSelect.addEventListener("change", () =>
      this.connectSelectedMidiDevice(),
    );
    document
      .getElementById("btn-reconnect-midi")
      .addEventListener("click", () => this.initMIDI());

    // Dynamic Level Change via Dropdown
    this.elDifficultySelect.addEventListener("change", (e) => {
      this.setDifficulty(e.target.value);
    });

    // Pause Shortcut [P]
    window.addEventListener("keydown", (e) => {
      if (e.key === "p" || e.key === "P") {
        this.togglePause();
      }
    });

    document.getElementById("btn-next").addEventListener("click", () => {
      if (advance()) this.startLevel();
    });

    const pianoKeys = "awsedftgzhuj";
    const held = new Set();
    window.addEventListener("keydown", e => {
      const index = pianoKeys.indexOf(e.key.toLowerCase());
      if (!this.gameStarted || this.isPaused || e.repeat || e.ctrlKey || e.metaKey || e.altKey || index<0 || e.key.length!==1) return;
      held.add(index);
      this.soundEngine.noteOn(60+index);
      this.notePressed(60+index);
    });
    window.addEventListener("keyup", e => {
      const index = pianoKeys.indexOf(e.key.toLowerCase());
      if (!held.delete(index)) return;
      this.soundEngine.noteOff(60+index);
      this.noteReleased(60+index);
    });
  }
}

try {
  CHORD_DATABASE = await getChordDatabase();
  for (const option of document.getElementById("difficulty-select").options) {
    if (!CHORD_DATABASE[option.value]?.chords.length) throw Error(option.value);
  }
  await lobby(new KeySlasherGame());
} catch(error) {
  document.getElementById("info").textContent="Laden fehlgeschlagen: "+error.message;
}
