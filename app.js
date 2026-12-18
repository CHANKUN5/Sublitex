(function () {
  "use strict";

  var QUESTION_SECONDS = 60;
  var PRESENTATION_MODES = {
    complete: {
      seconds: 15 * 60,
      warningSeconds: 5 * 60,
      readyNote: "Exposición completa lista. Cuando estés listo, inicia el ensayo.",
      warningNote: "Quedan cinco minutos para cerrar la exposición."
    },
    individual: {
      seconds: 6 * 60 + 30,
      warningSeconds: 60,
      readyNote: "Turno individual listo. Tienes seis minutos y treinta segundos.",
      warningNote: "Queda un minuto para cerrar tu parte."
    }
  };
  var BANK_STORAGE_KEY = "sublitex.bank.v1";
  var PROGRESS_STORAGE_PREFIX = "sublitex.progress.v1.";
  var REVIEW_DELAYS = [0, 5 * 60 * 1000, 24 * 60 * 60 * 1000, 3 * 24 * 60 * 60 * 1000, 7 * 24 * 60 * 60 * 1000, 14 * 24 * 60 * 60 * 1000];
  var elements = {};
  var defaultBank;
  var defaultBankKey;
  var bank;
  var bankKey;
  var progress;
  var current = null;
  var questionInterval = null;
  var recentIds = [];
  var mode = "smart";
  var presentation = {
    mode: "complete",
    remaining: PRESENTATION_MODES.complete.seconds,
    deadline: 0,
    running: false,
    interval: null,
    warned: false
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    [
      "bank-count", "question-category", "question-number", "question-text",
      "question-hint", "question-timer", "question-remaining", "answer-panel",
      "answer-text", "answer-time", "outcome-line", "next-question-btn",
      "respond-actions", "grade-actions", "finish-btn", "dont-know-btn",
      "correct-btn", "review-btn", "json-upload", "import-btn",
      "default-bank-btn", "bank-status", "presentation-time",
      "presentation-progress", "presentation-note", "presentation-start",
      "presentation-pause", "presentation-reset", "stat-answered",
      "stat-correct", "stat-review", "stat-time", "weak-list", "reset-progress"
    ].forEach(function (id) {
      elements[id] = byId(id);
    });
  }

  function hashString(value) {
    var hash = 2166136261;
    for (var i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function normalizeBank(input) {
    var list = Array.isArray(input) ? input : input && Array.isArray(input.preguntas) ? input.preguntas : null;
    if (!list || list.length === 0) {
      throw new Error("El JSON debe contener una lista de preguntas.");
    }
    if (list.length > 2000) {
      throw new Error("El banco supera el límite de 2000 preguntas.");
    }

    var seen = new Set();
    return list.map(function (item, index) {
      if (!item || typeof item.pregunta !== "string" || typeof item.respuesta !== "string") {
        throw new Error("La pregunta " + (index + 1) + " necesita los campos pregunta y respuesta.");
      }
      var pregunta = item.pregunta.trim();
      var respuesta = item.respuesta.trim();
      if (!pregunta || !respuesta) {
        throw new Error("La pregunta " + (index + 1) + " tiene texto vacío.");
      }
      if (pregunta.includes("\uFFFD") || respuesta.includes("\uFFFD")) {
        throw new Error("El JSON contiene caracteres dañados. Usa un archivo UTF-8.");
      }
      var id = item.id === undefined || item.id === null || String(item.id).trim() === ""
        ? "q-" + hashString(pregunta)
        : String(item.id).trim();
      if (seen.has(id)) {
        throw new Error("Hay identificadores repetidos: " + id + ".");
      }
      seen.add(id);
      return {
        id: id,
        categoria: typeof item.categoria === "string" && item.categoria.trim() ? item.categoria.trim() : "General",
        pregunta: pregunta,
        respuesta: respuesta
      };
    });
  }

  function bankSignature(questions) {
    return hashString(JSON.stringify(questions));
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (_error) {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_error) {
      // La práctica continúa aunque el navegador no permita guardar datos.
    }
  }

  function loadImportedBank() {
    var raw = readStorage(BANK_STORAGE_KEY);
    if (!raw) return null;
    try {
      return normalizeBank(JSON.parse(raw));
    } catch (_error) {
      removeStorage(BANK_STORAGE_KEY);
      return null;
    }
  }

  function loadProgress(key) {
    var raw = readStorage(PROGRESS_STORAGE_PREFIX + key);
    if (!raw) return { entries: {} };
    try {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.entries && typeof parsed.entries === "object" && !Array.isArray(parsed.entries)) {
        return parsed;
      }
    } catch (_error) {
      // Un progreso antiguo o dañado se inicia de nuevo.
    }
    return { entries: {} };
  }

  function saveProgress() {
    writeStorage(PROGRESS_STORAGE_PREFIX + bankKey, JSON.stringify(progress));
  }

  function getRecord(id) {
    return progress.entries[id] || null;
  }

  function setStatus(message, isError) {
    elements["bank-status"].textContent = message;
    elements["bank-status"].classList.toggle("is-error", Boolean(isError));
  }

  function formatClock(seconds) {
    var safe = Math.max(0, Math.ceil(seconds));
    return String(Math.floor(safe / 60)).padStart(2, "0") + ":" + String(safe % 60).padStart(2, "0");
  }

  function formatElapsed(seconds) {
    var safe = Math.max(0, Math.round(seconds));
    return safe + (safe === 1 ? " segundo" : " segundos");
  }

  function updateQuestionTimer() {
    if (!current || current.phase !== "asking") return;
    var millisecondsLeft = Math.max(0, current.deadline - Date.now());
    var secondsLeft = Math.ceil(millisecondsLeft / 1000);
    elements["question-remaining"].textContent = formatClock(secondsLeft);
    elements["question-timer"].style.setProperty("--timer-progress", (millisecondsLeft / (QUESTION_SECONDS * 1000) * 100).toFixed(1) + "%");
    elements["question-timer"].classList.toggle("is-warning", secondsLeft <= 15);
    if (millisecondsLeft <= 0) {
      revealQuestion("timeout");
    }
  }

  function stopQuestionTimer() {
    if (questionInterval !== null) {
      window.clearInterval(questionInterval);
      questionInterval = null;
    }
  }

  function selectQuestion() {
    var excluded = new Set(recentIds.slice(-2));
    var candidates = bank.filter(function (item) { return !excluded.has(item.id); });
    if (candidates.length === 0) candidates = bank.slice();

    if (mode === "random") {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    var now = Date.now();
    var weighted = candidates.map(function (item) {
      var record = getRecord(item.id);
      var weight;
      if (!record || !record.attempts) {
        weight = 3;
      } else if (record.box === 0) {
        weight = 8 + Math.min(record.wrong || 0, 5) * 2;
      } else {
        weight = Math.max(0.8, 3.5 - record.box * 0.55);
      }
      if (record && record.dueAt && record.dueAt > now) weight *= 0.65;
      if (record && record.attempts && record.timeSum / record.attempts >= 45) weight *= 1.35;
      return { item: item, weight: weight };
    });
    var total = weighted.reduce(function (sum, entry) { return sum + entry.weight; }, 0);
    var draw = Math.random() * total;
    for (var i = 0; i < weighted.length; i += 1) {
      draw -= weighted[i].weight;
      if (draw <= 0) return weighted[i].item;
    }
    return weighted[weighted.length - 1].item;
  }

  function setOutcome(message, kind) {
    elements["outcome-line"].textContent = message;
    elements["outcome-line"].classList.toggle("is-good", kind === "good");
    elements["outcome-line"].classList.toggle("is-review", kind === "review");
  }

  function resetQuestionCard() {
    stopQuestionTimer();
    current = null;
    elements["question-category"].textContent = "Lista para empezar";
    elements["question-number"].textContent = "Sublitex";
    elements["question-text"].textContent = "Pulsa «Generar pregunta» para comenzar.";
    elements["question-hint"].textContent = "Tendrás un minuto para pensar y responder en voz alta.";
    elements["question-remaining"].textContent = "01:00";
    elements["question-timer"].style.setProperty("--timer-progress", "0%");
    elements["question-timer"].classList.remove("is-warning");
    elements["answer-panel"].hidden = true;
    elements["answer-text"].textContent = "";
    elements["answer-time"].textContent = "";
    elements["next-question-btn"].hidden = false;
    elements["next-question-btn"].disabled = false;
    elements["next-question-btn"].firstChild.textContent = "Generar pregunta ";
    elements["respond-actions"].hidden = true;
    elements["grade-actions"].hidden = true;
    setOutcome("", "");
  }

  function startQuestion() {
    if (!bank.length) return;
    var item = selectQuestion();
    recentIds.push(item.id);
    if (recentIds.length > 4) recentIds.shift();
    current = {
      item: item,
      phase: "asking",
      startedAt: Date.now(),
      deadline: Date.now() + QUESTION_SECONDS * 1000,
      elapsed: 0
    };
    elements["question-category"].textContent = item.categoria;
    elements["question-number"].textContent = "Pregunta " + item.id;
    elements["question-text"].textContent = item.pregunta;
    elements["question-hint"].textContent = "Respóndela en voz alta. La respuesta aparecerá al terminar.";
    elements["answer-panel"].hidden = true;
    elements["answer-text"].textContent = "";
    elements["answer-time"].textContent = "";
    elements["next-question-btn"].hidden = true;
    elements["respond-actions"].hidden = false;
    elements["grade-actions"].hidden = true;
    setOutcome("", "");
    updateQuestionTimer();
    questionInterval = window.setInterval(updateQuestionTimer, 200);
  }

  function scoreCurrent(correct, timedOut) {
    if (!current || current.scored) return;
    var id = current.item.id;
    var record = getRecord(id) || {
      attempts: 0, correct: 0, wrong: 0, timeouts: 0, timeSum: 0,
      lastSeconds: 0, lastSeen: 0, box: 0, dueAt: 0
    };
    record.attempts += 1;
    record.timeSum += current.elapsed;
    record.lastSeconds = current.elapsed;
    record.lastSeen = Date.now();
    if (correct) {
      record.correct += 1;
      record.box = Math.min(5, record.box + 1);
      record.dueAt = Date.now() + REVIEW_DELAYS[record.box];
    } else {
      record.wrong += 1;
      if (timedOut) record.timeouts += 1;
      record.box = 0;
      record.dueAt = Date.now() + 45 * 1000;
    }
    progress.entries[id] = record;
    current.scored = true;
    current.phase = "graded";
    saveProgress();
    renderProgress();
  }

  function revealQuestion(reason) {
    if (!current || current.phase !== "asking") return;
    stopQuestionTimer();
    var elapsed = Math.min(QUESTION_SECONDS, (Date.now() - current.startedAt) / 1000);
    var timedOut = reason === "timeout" || Date.now() >= current.deadline;
    current.elapsed = timedOut ? QUESTION_SECONDS : elapsed;
    current.phase = "revealed";
    elements["question-remaining"].textContent = formatClock(Math.max(0, QUESTION_SECONDS - current.elapsed));
    elements["question-timer"].style.setProperty("--timer-progress", ((QUESTION_SECONDS - current.elapsed) / QUESTION_SECONDS * 100).toFixed(1) + "%");
    elements["question-timer"].classList.toggle("is-warning", timedOut || QUESTION_SECONDS - current.elapsed <= 15);
    elements["answer-text"].textContent = current.item.respuesta;
    elements["answer-time"].textContent = "Tiempo empleado: " + formatElapsed(current.elapsed) + ".";
    elements["answer-panel"].hidden = false;
    elements["respond-actions"].hidden = true;
    if (timedOut || reason === "unknown") {
      scoreCurrent(false, timedOut);
      elements["grade-actions"].hidden = true;
      elements["next-question-btn"].hidden = false;
      elements["next-question-btn"].firstChild.textContent = "Otra pregunta ";
      setOutcome(timedOut ? "Se agotó el minuto. Esta pregunta volverá al repaso." : "Marcada para repasar.", "review");
    } else {
      elements["grade-actions"].hidden = false;
      elements["next-question-btn"].hidden = true;
      setOutcome("Compara lo que dijiste con la respuesta y califícate.", "");
    }
  }

  function gradeCurrent(correct) {
    if (!current || current.phase !== "revealed") return;
    scoreCurrent(correct, false);
    elements["grade-actions"].hidden = true;
    elements["next-question-btn"].hidden = false;
    elements["next-question-btn"].firstChild.textContent = "Otra pregunta ";
    setOutcome(correct ? "Bien. La verás de nuevo más adelante." : "Guardada para practicarla pronto.", correct ? "good" : "review");
  }

  function renderProgress() {
    var records = bank.map(function (item) {
      return { item: item, record: getRecord(item.id) };
    });
    var practiced = records.filter(function (entry) { return entry.record && entry.record.attempts > 0; });
    var attempts = practiced.reduce(function (sum, entry) { return sum + entry.record.attempts; }, 0);
    var correct = practiced.reduce(function (sum, entry) { return sum + entry.record.correct; }, 0);
    var timeSum = practiced.reduce(function (sum, entry) { return sum + entry.record.timeSum; }, 0);
    var review = practiced.filter(function (entry) { return entry.record.box === 0; });

    elements["stat-answered"].textContent = String(attempts);
    elements["stat-correct"].textContent = String(correct);
    elements["stat-review"].textContent = String(review.length);
    elements["stat-time"].textContent = attempts ? Math.round(timeSum / attempts) + " s" : "—";

    var weak = practiced.filter(function (entry) { return entry.record.wrong > 0; });
    weak.sort(function (a, b) {
      return a.record.box - b.record.box ||
        b.record.wrong - a.record.wrong ||
        b.record.timeSum / b.record.attempts - a.record.timeSum / a.record.attempts;
    });
    elements["weak-list"].replaceChildren();
    if (!weak.length) {
      var empty = document.createElement("li");
      empty.className = "weak-empty";
      empty.textContent = "Todavía no hay preguntas marcadas para repaso.";
      elements["weak-list"].appendChild(empty);
      return;
    }
    weak.slice(0, 5).forEach(function (entry) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      var meta = document.createElement("span");
      label.className = "weak-question";
      meta.className = "weak-meta";
      label.textContent = entry.item.pregunta;
      meta.textContent = entry.record.box > 0
        ? "En progreso · " + entry.record.wrong + (entry.record.wrong === 1 ? " fallo" : " fallos")
        : entry.record.wrong + (entry.record.wrong === 1 ? " fallo" : " fallos");
      li.append(label, meta);
      elements["weak-list"].appendChild(li);
    });
  }

  function setBank(nextBank, imported, message) {
    bank = nextBank;
    bankKey = bankSignature(bank);
    progress = loadProgress(bankKey);
    recentIds = [];
    resetQuestionCard();
    renderProgress();
    elements["bank-count"].textContent = bank.length + (bank.length === 1 ? " pregunta" : " preguntas");
    elements["default-bank-btn"].hidden = !imported;
    setStatus(message || "", false);
  }

  function switchView(view) {
    ["practica", "exposicion", "progreso"].forEach(function (name) {
      var active = name === view;
      byId("view-" + name).hidden = !active;
      document.querySelector('[data-view="' + name + '"]').classList.toggle("is-active", active);
      if (active) document.querySelector('[data-view="' + name + '"]').setAttribute("aria-current", "page");
      else document.querySelector('[data-view="' + name + '"]').removeAttribute("aria-current");
    });
    if (view === "progreso") renderProgress();
    if (window.location.hash !== "#" + view) {
      window.location.hash = view;
    }
  }

  function renderPresentation() {
    var config = PRESENTATION_MODES[presentation.mode];
    elements["presentation-time"].textContent = formatClock(presentation.remaining);
    elements["presentation-time"].classList.toggle("is-warning", presentation.remaining <= config.warningSeconds);
    elements["presentation-progress"].style.width = ((config.seconds - presentation.remaining) / config.seconds * 100).toFixed(1) + "%";
    elements["presentation-start"].disabled = presentation.running;
    elements["presentation-pause"].disabled = !presentation.running;
    elements["presentation-start"].textContent = presentation.remaining === 0
      ? "Iniciar de nuevo"
      : presentation.remaining < config.seconds && !presentation.running ? "Continuar" : "Iniciar";
  }

  function stopPresentationInterval() {
    if (presentation.interval !== null) {
      window.clearInterval(presentation.interval);
      presentation.interval = null;
    }
  }

  function tickPresentation() {
    if (!presentation.running) return;
    var config = PRESENTATION_MODES[presentation.mode];
    presentation.remaining = Math.max(0, Math.ceil((presentation.deadline - Date.now()) / 1000));
    if (presentation.remaining <= config.warningSeconds && !presentation.warned && presentation.remaining > 0) {
      presentation.warned = true;
      elements["presentation-note"].textContent = config.warningNote;
    }
    if (presentation.remaining === 0) {
      presentation.running = false;
      stopPresentationInterval();
      elements["presentation-note"].textContent = "Tiempo completo. Anota qué parte necesitas ajustar.";
      elements["presentation-start"].textContent = "Iniciar de nuevo";
    }
    renderPresentation();
  }

  function startPresentation() {
    if (presentation.running) return;
    if (presentation.remaining <= 0) {
      presentation.remaining = PRESENTATION_MODES[presentation.mode].seconds;
      presentation.warned = false;
    }
    presentation.running = true;
    presentation.deadline = Date.now() + presentation.remaining * 1000;
    elements["presentation-note"].textContent = "Ensayo en marcha. Habla con el ritmo de tu sustentación.";
    renderPresentation();
    presentation.interval = window.setInterval(tickPresentation, 200);
  }

  function pausePresentation() {
    if (!presentation.running) return;
    tickPresentation();
    if (!presentation.running) return;
    presentation.running = false;
    stopPresentationInterval();
    elements["presentation-note"].textContent = "Ensayo en pausa.";
    renderPresentation();
  }

  function resetPresentation() {
    stopPresentationInterval();
    presentation.running = false;
    var config = PRESENTATION_MODES[presentation.mode];
    presentation.remaining = config.seconds;
    presentation.warned = false;
    elements["presentation-note"].textContent = config.readyNote;
    renderPresentation();
  }

  function switchPresentationMode(nextMode) {
    if (!PRESENTATION_MODES[nextMode] || presentation.mode === nextMode) return;
    stopPresentationInterval();
    presentation.running = false;
    presentation.mode = nextMode;
    presentation.remaining = PRESENTATION_MODES[nextMode].seconds;
    presentation.warned = false;
    elements["presentation-note"].textContent = PRESENTATION_MODES[nextMode].readyNote;
    document.querySelectorAll("[data-presentation-mode]").forEach(function (button) {
      var active = button.dataset.presentationMode === nextMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderPresentation();
  }

  async function importJson(file) {
    if (!file) return;
    try {
      var raw = await file.text();
      var imported = normalizeBank(JSON.parse(raw));
      var saved = writeStorage(BANK_STORAGE_KEY, JSON.stringify(imported));
      setBank(imported, bankSignature(imported) !== defaultBankKey,
        imported.length + " preguntas importadas." + (saved ? "" : " El navegador no pudo conservar este banco al cerrar la página."));
    } catch (error) {
      setStatus(error instanceof SyntaxError ? "El archivo no contiene JSON válido." : error.message || "No se pudo importar el archivo.", true);
    } finally {
      elements["json-upload"].value = "";
    }
  }

  function bindEvents() {
    document.querySelectorAll("[data-view]").forEach(function (button) {
      button.addEventListener("click", function () { switchView(button.dataset.view); });
    });
    document.querySelectorAll("[data-mode]").forEach(function (button) {
      button.addEventListener("click", function () {
        mode = button.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach(function (item) {
          var active = item.dataset.mode === mode;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
      });
    });
    elements["next-question-btn"].addEventListener("click", startQuestion);
    elements["finish-btn"].addEventListener("click", function () { revealQuestion("finished"); });
    elements["dont-know-btn"].addEventListener("click", function () { revealQuestion("unknown"); });
    elements["correct-btn"].addEventListener("click", function () { gradeCurrent(true); });
    elements["review-btn"].addEventListener("click", function () { gradeCurrent(false); });
    elements["import-btn"].addEventListener("click", function () { elements["json-upload"].click(); });
    elements["json-upload"].addEventListener("change", function (event) {
      importJson(event.target.files && event.target.files[0]);
    });
    elements["default-bank-btn"].addEventListener("click", function () {
      removeStorage(BANK_STORAGE_KEY);
      setBank(defaultBank, false, "Banco inicial restaurado.");
    });
    elements["reset-progress"].addEventListener("click", function () {
      if (!window.confirm("¿Reiniciar el progreso del banco activo?")) return;
      removeStorage(PROGRESS_STORAGE_PREFIX + bankKey);
      progress = { entries: {} };
      renderProgress();
      setStatus("Progreso del banco activo reiniciado.", false);
    });
    elements["presentation-start"].addEventListener("click", startPresentation);
    elements["presentation-pause"].addEventListener("click", pausePresentation);
    elements["presentation-reset"].addEventListener("click", resetPresentation);
    document.querySelectorAll("[data-presentation-mode]").forEach(function (button) {
      button.addEventListener("click", function () { switchPresentationMode(button.dataset.presentationMode); });
    });
    document.addEventListener("visibilitychange", function () {
      updateQuestionTimer();
      tickPresentation();
    });
    window.addEventListener("hashchange", function () {
      var view = window.location.hash.slice(1);
      if (["practica", "exposicion", "progreso"].includes(view)) switchView(view);
    });
  }

  function init() {
    cacheElements();
    try {
      defaultBank = normalizeBank(window.SUBLITEX_DEFAULT_QUESTIONS);
    } catch (_error) {
      setStatus("No se pudo cargar el banco inicial. Importa un JSON válido.", true);
      return;
    }
    defaultBankKey = bankSignature(defaultBank);
    var imported = loadImportedBank();
    setBank(imported || defaultBank, Boolean(imported && bankSignature(imported) !== defaultBankKey), "");
    bindEvents();
    renderPresentation();
    var view = window.location.hash.slice(1);
    switchView(["practica", "exposicion", "progreso"].includes(view) ? view : "practica");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
