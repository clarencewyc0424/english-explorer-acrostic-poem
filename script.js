(function () {
  "use strict";

  var STORAGE_KEY = "chc-info-day-acrostic-draft-2026";
  var BLOCKED_CUSTOM = { SUN: true, TOM: true, SARAH: true };

  var officialWords = ["CHC", "HOPE", "KIND", "DREAM", "SCHOOL"];

  var state = defaultState();

  var wordButtons = document.querySelectorAll(".word-btn");
  var targetButtons = document.querySelectorAll(".target-btn");
  var customWrap = document.getElementById("custom-word-wrap");
  var customInput = document.getElementById("custom-word");
  var customMsg = document.getElementById("custom-word-msg");
  var chosenStatus = document.getElementById("chosen-word-status");
  var poemGrid = document.getElementById("poem-grid");
  var planStatus = document.getElementById("plan-status");
  var spineTip = document.getElementById("spine-tip");
  var thinkChoose = document.getElementById("think-choose");
  var thinkOf = document.getElementById("think-of");
  var thinkSenses = document.getElementById("think-senses");
  var practiceBox = document.getElementById("practice-box");
  var targetSupport = document.getElementById("target-support");
  var copyStatus = document.getElementById("copy-status");
  var samplePoem = document.querySelector("#hope-example .sample-poem");
  var btnAcross = document.getElementById("btn-read-across");
  var btnDown = document.getElementById("btn-read-down");
  var btnReadClear = document.getElementById("btn-read-clear");
  var chcBrainstorm = document.getElementById("chc-brainstorm");
  var chcSample = document.getElementById("chc-sample");
  var btnNeedExample = document.getElementById("btn-need-example");
  var btnShowChc = document.getElementById("btn-show-chc-sample");
  var clearDialog = document.getElementById("clear-dialog");
  var lastFocus = null;

  function defaultState() {
    return {
      wordChoice: "",
      customWord: "",
      thinkChoose: "",
      thinkOf: "",
      thinkSenses: "",
      islands: { people: "", places: "", scenes: "", feelings: "", actions: "" },
      target: "",
      lines: [],
      practice: "",
      prompts: { word: "", see: "", think: "", wonder: "" },
      chc: { like: "", do: "", feel: "" },
      chcBrainstormShown: false,
      chcExampleShown: false
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      var base = defaultState();
      state = {
        wordChoice: saved.wordChoice || "",
        customWord: saved.customWord || "",
        thinkChoose: saved.thinkChoose || "",
        thinkOf: saved.thinkOf || "",
        thinkSenses: saved.thinkSenses || "",
        islands: Object.assign(base.islands, saved.islands || {}),
        target: saved.target || "",
        lines: Array.isArray(saved.lines) ? saved.lines : [],
        practice: saved.practice || "",
        prompts: Object.assign(base.prompts, saved.prompts || {}),
        chc: Object.assign(base.chc, saved.chc || {}),
        chcBrainstormShown: !!saved.chcBrainstormShown,
        chcExampleShown: !!saved.chcExampleShown
      };
    } catch (err) {
      state = defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Private mode or full storage: keep working in memory only.
    }
  }

  function getActiveWord() {
    if (state.wordChoice === "CUSTOM") {
      var custom = validateCustom(state.customWord);
      return custom.ok ? custom.word : "";
    }
    if (officialWords.indexOf(state.wordChoice) !== -1) {
      return state.wordChoice;
    }
    return "";
  }

  function validateCustom(value) {
    var word = String(value || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!word) {
      return { ok: false, word: "", message: "Type a short word with 3–5 letters.　請輸入 3 至 5 個字母的短詞。" };
    }
    if (!/^[A-Z]+$/.test(word)) {
      return { ok: false, word: word, message: "Please use letters only.　請只使用英文字母。" };
    }
    if (word.length < 3 || word.length > 5) {
      return { ok: false, word: word, message: "Use 3, 4 or 5 letters only. SCHOOL is the only 6-letter official word.　只限 3 至 5 個字母。" };
    }
    if (BLOCKED_CUSTOM[word]) {
      return { ok: false, word: word, message: "Please choose a different word, or ask a teacher.　請選另一個詞，或先問老師。" };
    }
    return { ok: true, word: word, message: "This word can be used if a teacher has said yes.　如老師已同意，便可用這個詞。" };
  }

  function fillFormFromState() {
    document.getElementById("island-people").value = state.islands.people;
    document.getElementById("island-places").value = state.islands.places;
    document.getElementById("island-scenes").value = state.islands.scenes;
    document.getElementById("island-feelings").value = state.islands.feelings;
    document.getElementById("island-actions").value = state.islands.actions;
    document.getElementById("prompt-word").value = state.prompts.word;
    document.getElementById("prompt-see").value = state.prompts.see;
    document.getElementById("prompt-think").value = state.prompts.think;
    document.getElementById("prompt-wonder").value = state.prompts.wonder;
    thinkChoose.value = state.thinkChoose;
    thinkOf.value = state.thinkOf;
    thinkSenses.value = state.thinkSenses;
    practiceBox.value = state.practice;
    customInput.value = state.customWord;
    document.getElementById("chc-like").value = state.chc.like;
    document.getElementById("chc-do").value = state.chc.do;
    document.getElementById("chc-feel").value = state.chc.feel;
    chcBrainstorm.hidden = !state.chcBrainstormShown;
    chcSample.hidden = !(state.chcBrainstormShown && state.chcExampleShown);
    renderWordChoice();
    renderTarget();
    renderGrid();
  }

  function renderWordChoice() {
    wordButtons.forEach(function (btn) {
      var selected = btn.getAttribute("data-word") === state.wordChoice;
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    customWrap.hidden = state.wordChoice !== "CUSTOM";

    var word = getActiveWord();
    if (state.wordChoice === "CUSTOM") {
      var result = validateCustom(state.customWord);
      customMsg.textContent = result.message;
      customMsg.className = "hint " + (result.ok ? "ok" : (state.customWord ? "bad" : ""));
      chosenStatus.textContent = result.ok
        ? "You chose: " + result.word + "　你選擇了：" + result.word
        : "You chose another short word. Ask a teacher, then type 3–5 letters.　你選擇了另一個短詞。請先問老師，再輸入 3 至 5 個字母。";
    } else if (word) {
      customMsg.textContent = "";
      customMsg.className = "hint";
      chosenStatus.textContent = "You chose: " + word + "　你選擇了：" + word;
    } else {
      customMsg.textContent = "";
      chosenStatus.textContent = "";
    }
  }

  function targetSupportText(target) {
    if (target === "1") {
      return "Target 1 support: Short phrases are OK. A shorter word (CHC, HOPE, or KIND) is a good choice. You may use words from the island cards.　目標 1：可以用短語。較短的詞較容易寫。可以使用島上字卡的詞。";
    }
    if (target === "2") {
      return "Target 2 support: Try complete sentences that form one clear idea.　目標 2：試用完整句子，寫出一個清楚的意思。";
    }
    if (target === "3") {
      return "Target 3 support: Try complete sentences. Also try one of these: rhyme, a short complete story, or richer words from the islands.　目標 3：用完整句子，並試做其中一項：押韻、短小完整故事，或使用從島上收集的較豐富詞語。";
    }
    return "";
  }

  function renderTarget() {
    targetButtons.forEach(function (btn) {
      var selected = btn.getAttribute("data-target") === state.target;
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    var text = targetSupportText(state.target);
    targetSupport.textContent = text;
    targetSupport.hidden = !text;
  }

  function renderGrid() {
    var word = getActiveWord();
    poemGrid.innerHTML = "";
    if (!word) {
      poemGrid.hidden = true;
      spineTip.hidden = true;
      if (state.wordChoice === "CUSTOM") {
        planStatus.textContent = "Type a valid 3–5 letter word above. The lines will appear here.　請在上面輸入有效的 3 至 5 個字母短詞。";
      } else {
        planStatus.textContent = "Choose a word above first. The lines will appear here.　請先在上面選擇主題詞，詩行會顯示在這裏。";
      }
      return;
    }

    planStatus.textContent = "Write one line for each letter of " + word + ".　請為 " + word + " 的每個字母寫一行。";
    poemGrid.hidden = false;
    spineTip.hidden = false;

    word.split("").forEach(function (letter, index) {
      var row = document.createElement("div");
      row.className = "poem-line";

      var spine = document.createElement("span");
      spine.className = "spine-letter";
      spine.textContent = letter;
      spine.setAttribute("aria-hidden", "true");

      var label = document.createElement("label");
      label.className = "visually-hidden";
      if (!document.getElementById("vh-style")) {
        var style = document.createElement("style");
        style.id = "vh-style";
        style.textContent = ".visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}";
        document.head.appendChild(style);
      }

      var input = document.createElement("input");
      input.type = "text";
      input.className = "line-input";
      input.id = "line-" + index;
      input.maxLength = 120;
      input.autocomplete = "off";
      input.spellcheck = true;
      input.setAttribute("aria-label", "Line " + (index + 1) + " starts with " + letter + ". Type the rest of the line, with no space after " + letter + ".");
      input.placeholder = "write the rest of this line";
      input.value = state.lines[index] || "";
      input.addEventListener("input", function () {
        // Do not let a leading space split the first word ("H earts").
        if (/^\s/.test(input.value)) {
          input.value = input.value.replace(/^\s+/, "");
        }
        state.lines[index] = input.value;
        save();
      });

      label.setAttribute("for", input.id);
      label.textContent = "Line " + (index + 1) + ", first letter " + letter;

      row.appendChild(spine);
      row.appendChild(label);
      row.appendChild(input);
      poemGrid.appendChild(row);
    });
  }

  function setWordChoice(choice, fromUser) {
    state.wordChoice = choice;
    if (choice && choice !== "CUSTOM") {
      if (fromUser) {
        state.thinkChoose = choice;
        thinkChoose.value = choice;
      }
    }
    renderWordChoice();
    renderGrid();
    save();
  }

  wordButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setWordChoice(btn.getAttribute("data-word"), true);
      if (state.wordChoice === "CUSTOM") {
        customInput.focus();
      }
    });
  });

  customInput.addEventListener("input", function () {
    var cleaned = customInput.value.toUpperCase().replace(/[^A-Za-z]/g, "");
    if (cleaned !== customInput.value) {
      customInput.value = cleaned;
    }
    state.customWord = customInput.value;
    var result = validateCustom(state.customWord);
    if (result.ok) {
      state.thinkChoose = result.word;
      thinkChoose.value = result.word;
    }
    renderWordChoice();
    renderGrid();
    save();
  });

  targetButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-target");
      state.target = state.target === value ? "" : value;
      renderTarget();
      save();
    });
  });

  function bindText(id, writer) {
    document.getElementById(id).addEventListener("input", function (event) {
      writer(event.target.value);
      save();
    });
  }

  bindText("island-people", function (v) { state.islands.people = v; });
  bindText("island-places", function (v) { state.islands.places = v; });
  bindText("island-scenes", function (v) { state.islands.scenes = v; });
  bindText("island-feelings", function (v) { state.islands.feelings = v; });
  bindText("island-actions", function (v) { state.islands.actions = v; });
  bindText("prompt-word", function (v) { state.prompts.word = v; });
  bindText("prompt-see", function (v) { state.prompts.see = v; });
  bindText("prompt-think", function (v) { state.prompts.think = v; });
  bindText("prompt-wonder", function (v) { state.prompts.wonder = v; });
  bindText("chc-like", function (v) { state.chc.like = v; });
  bindText("chc-do", function (v) { state.chc.do = v; });
  bindText("chc-feel", function (v) { state.chc.feel = v; });

  thinkChoose.addEventListener("input", function () {
    state.thinkChoose = thinkChoose.value;
    save();
  });
  thinkOf.addEventListener("input", function () {
    state.thinkOf = thinkOf.value;
    save();
  });
  thinkSenses.addEventListener("input", function () {
    state.thinkSenses = thinkSenses.value;
    save();
  });
  practiceBox.addEventListener("input", function () {
    state.practice = practiceBox.value;
    save();
  });

  function buildDraftText() {
    var word = getActiveWord();
    if (!word) return "";
    return word.split("").map(function (letter, index) {
      return letter + (state.lines[index] || "");
    }).join("\n");
  }

  document.getElementById("btn-copy-draft").addEventListener("click", function () {
    var text = buildDraftText();
    if (!text) {
      copyStatus.textContent = "Choose a word and write some lines first.　請先選詞並寫一些詩行。";
      copyStatus.className = "hint bad";
      return;
    }
    practiceBox.value = text;
    state.practice = text;
    save();
    copyStatus.textContent = "Your draft is now in the practice box below.　草稿已複製到下面的練習格。";
    copyStatus.className = "hint ok";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    document.getElementById("write").scrollIntoView({ block: "start" });
  });

  function setReadMode(mode) {
    samplePoem.setAttribute("data-mode", mode || "");
    btnAcross.setAttribute("aria-pressed", mode === "across" ? "true" : "false");
    btnDown.setAttribute("aria-pressed", mode === "down" ? "true" : "false");
  }

  btnAcross.addEventListener("click", function () {
    setReadMode(samplePoem.getAttribute("data-mode") === "across" ? "" : "across");
  });
  btnDown.addEventListener("click", function () {
    setReadMode(samplePoem.getAttribute("data-mode") === "down" ? "" : "down");
  });
  btnReadClear.addEventListener("click", function () {
    setReadMode("");
  });

  btnNeedExample.addEventListener("click", function () {
    state.chcBrainstormShown = true;
    chcBrainstorm.hidden = false;
    chcSample.hidden = !state.chcExampleShown;
    save();
    chcBrainstorm.scrollIntoView({ block: "start" });
  });

  btnShowChc.addEventListener("click", function () {
    state.chcExampleShown = true;
    chcSample.hidden = false;
    save();
    chcSample.scrollIntoView({ block: "start" });
  });

  function openClearDialog() {
    lastFocus = document.activeElement;
    clearDialog.hidden = false;
    document.getElementById("btn-clear-cancel").focus();
  }

  function closeClearDialog() {
    clearDialog.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function wipeAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {}
    state = defaultState();
    setReadMode("");
    copyStatus.textContent = "";
    copyStatus.className = "hint";
    fillFormFromState();
    closeClearDialog();
    window.scrollTo(0, 0);
  }

  document.querySelectorAll("[data-open-clear]").forEach(function (btn) {
    btn.addEventListener("click", openClearDialog);
  });
  document.getElementById("btn-clear-confirm").addEventListener("click", wipeAll);
  document.getElementById("btn-clear-cancel").addEventListener("click", closeClearDialog);
  clearDialog.addEventListener("click", function (event) {
    if (event.target === clearDialog) closeClearDialog();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !clearDialog.hidden) {
      closeClearDialog();
    }
  });

  var sections = ["learn", "collect", "choose", "think", "plan", "write"].map(function (id) {
    return document.getElementById(id);
  });
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".step-nav-links a"));
  var stepNav = document.getElementById("step-nav");
  var jumpingTo = "";
  var jumpTimer = 0;

  function navOffsetPx() {
    var height = stepNav ? stepNav.getBoundingClientRect().height : 0;
    return Math.ceil(height) + 12;
  }

  function applyNavMetrics() {
    var pad = navOffsetPx();
    document.documentElement.style.setProperty("--nav-offset", pad + "px");
    var write = document.getElementById("write");
    var after = 0;
    var clearPanel = document.querySelector(".clear-panel");
    var footer = document.querySelector(".site-footer");
    var currentExtra = parseFloat(document.documentElement.style.getPropertyValue("--end-spacer")) || 0;
    if (clearPanel) after += clearPanel.getBoundingClientRect().height;
    if (footer) after += footer.getBoundingClientRect().height - currentExtra;
    var writeHeight = write ? write.getBoundingClientRect().height : 0;
    var needed = window.innerHeight - pad;
    var extra = Math.max(0, Math.ceil(needed - writeHeight - after));
    document.documentElement.style.setProperty("--end-spacer", extra + "px");
    updateCurrentStep();
  }

  function updateCurrentStep() {
    if (jumpingTo) return;
    var current = sections[0];
    var offset = navOffsetPx();
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= offset + 1) current = section;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("is-current", link.getAttribute("href") === "#" + current.id);
    });
  }

  function endJump() {
    jumpingTo = "";
    if (jumpTimer) {
      clearTimeout(jumpTimer);
      jumpTimer = 0;
    }
    updateCurrentStep();
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      jumpingTo = link.getAttribute("href");
      navLinks.forEach(function (other) {
        other.classList.remove("is-current");
      });
      link.classList.add("is-current");
      if (jumpTimer) clearTimeout(jumpTimer);
      jumpTimer = setTimeout(endJump, 600);
    });
  });

  window.addEventListener("scroll", updateCurrentStep, { passive: true });
  window.addEventListener("scrollend", endJump);
  window.addEventListener("resize", applyNavMetrics);
  if (window.ResizeObserver && stepNav) {
    new ResizeObserver(applyNavMetrics).observe(stepNav);
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("motion-ok");
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll(".card").forEach(function (card) {
        io.observe(card);
      });
    } else {
      document.querySelectorAll(".card").forEach(function (card) {
        card.classList.add("is-visible");
      });
    }
  }

  load();
  fillFormFromState();
  applyNavMetrics();
})();
