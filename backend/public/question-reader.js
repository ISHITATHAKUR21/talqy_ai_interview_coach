// TALQY interview question playback. Load once from the interview site's HTML.
(() => {
  const voice = window.speechSynthesis;
  if (!voice || !window.SpeechSynthesisUtterance) return;

  let activeQuestion = "";
  let utterance;
  let recordingRequested = false;
  const panel = document.createElement("div");
  const replay = document.createElement("button");
  const mute = document.createElement("button");
  panel.className = "actions";
  replay.type = mute.type = "button";
  replay.textContent = "Read question aloud";
  let muted = false;
  function updateMute() {
    mute.textContent = muted ? "Enable interviewer voice" : "Mute interviewer";
  }
  function stop() {
    if (utterance) voice.cancel();
    utterance = null;
  }
  function speak() {
    stop();
    const heading = document.querySelector(".question h2");
    if (!heading || recordingRequested) return;
    utterance = new SpeechSynthesisUtterance(heading.textContent.trim());
    utterance.lang = document.documentElement.lang || "en";
    voice.speak(utterance);
  }
  replay.onclick = speak;
  mute.onclick = () => {
    muted = !muted;
    updateMute();
    if (muted) stop();
    else speak();
  };
  updateMute();
  panel.append(replay, mute);

  function sync() {
    if (!window.document) return;
    const heading = document.querySelector(".question h2");
    if (!heading) {
      if (activeQuestion) stop();
      activeQuestion = "";
      recordingRequested = false;
      panel.remove();
      return;
    }
    const card = heading.closest(".question");
    if (panel.parentNode !== card) card.append(panel);
    const rec = document.querySelector(".record button");
    if (!rec || (!rec.disabled && /record answer/i.test(rec.textContent))) {
      recordingRequested = false;
    }
    replay.disabled = recordingRequested;
    const key = [location.href, card.querySelector("small")?.textContent, heading.textContent].join("|");
    if (key !== activeQuestion) {
      activeQuestion = key;
      stop();
      if (!muted) speak();
    }
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button");
    if (button?.closest(".record") && /record answer/i.test(button.textContent)) {
      recordingRequested = true;
      replay.disabled = true;
      stop();
    }
  }, true);
  window.addEventListener("pagehide", stop);
  new MutationObserver(sync).observe(document.body, { childList: true, characterData: true, subtree: true });
  sync();
})();
