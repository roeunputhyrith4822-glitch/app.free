const homeScreen = document.getElementById("homeScreen");
const enhancerScreen = document.getElementById("enhancerScreen");
const filesScreen = document.getElementById("filesScreen");

const backHomeBtn = document.getElementById("backHomeBtn");
const filesBackBtn = document.getElementById("filesBackBtn");
const pickMediaBtn = document.getElementById("pickMediaBtn");
const reuploadChip = document.getElementById("reuploadChip");
const emptyDropzone = document.getElementById("emptyDropzone");
const mediaInput = document.getElementById("mediaInput");

const editorTitle = document.getElementById("editorTitle");
const compareStage = document.getElementById("compareStage");
const beforeLayer = document.getElementById("beforeLayer");
const dividerBar = document.getElementById("dividerBar");
const beforeImg = document.getElementById("beforeImg");
const afterImg = document.getElementById("afterImg");
const beforeVideo = document.getElementById("beforeVideo");
const afterVideo = document.getElementById("afterVideo");
const beforeTag = document.getElementById("beforeTag");
const afterTag = document.getElementById("afterTag");

const videoBar = document.getElementById("videoBar");
const playPauseBtn = document.getElementById("playPauseBtn");
const muteBtn = document.getElementById("muteBtn");
const vTime = document.getElementById("vTime");
const vSeek = document.getElementById("vSeek");

const statusBanner = document.getElementById("statusBanner");
const resCards = document.querySelectorAll(".q-btn");
const enhanceNowBtn = document.getElementById("enhanceNowBtn");
const completeMsg = document.getElementById("completeMsg");
const tryAgainBtn = document.getElementById("tryAgainBtn");
const saveResBtn = document.getElementById("saveResBtn");
const saveResLabel = document.getElementById("saveResLabel");
const filesList = document.getElementById("filesList");

const featureCards = document.querySelectorAll(".tool-card");
const tabBtns = document.querySelectorAll(".bar-tab");
const heroBanner = document.getElementById("heroBanner");

let selectedRes = "FHD";
let selectedPx = 1080;
let isEnhanced = false;
let isVideo = false;
let hasMedia = false;
let isDragging = false;
let isExporting = false;
let currentUrl = null;
const savedItems = [];

function openScreen(target) {
  [homeScreen, enhancerScreen, filesScreen].forEach((s) => s.classList.remove("active"));
  target.classList.add("active");
}

function setResolution(res, px) {
  selectedRes = res;
  selectedPx = Number(px) || 1080;
  resCards.forEach((c) => c.classList.toggle("active", c.dataset.res === res));
  saveResLabel.textContent = `Save (${res})`;
  afterTag.textContent = `After (${res})`;
  applyEnhancementPreview();
}

featureCards.forEach((card) => {
  card.addEventListener("click", () => {
    const action = card.dataset.action;
    if (action === "files") {
      openScreen(filesScreen);
      return;
    }
    if (action === "video") {
      editorTitle.textContent = "Video Enhancer";
    } else if (action === "upscale") {
      editorTitle.textContent = "AI Upscaler";
      setResolution("4K", 2160);
    } else if (action === "denoise") {
      editorTitle.textContent = "Denoise";
    } else {
      editorTitle.textContent = "Photo Enhancer";
    }
    openScreen(enhancerScreen);
  });
});

heroBanner.addEventListener("click", () => {
  editorTitle.textContent = "Photo Enhancer";
  openScreen(enhancerScreen);
});

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "home") openScreen(homeScreen);
    else if (tab === "files") openScreen(filesScreen);
    else if (tab === "video") {
      editorTitle.textContent = "Video Enhancer";
      openScreen(enhancerScreen);
    } else {
      editorTitle.textContent = "Photo Enhancer";
      openScreen(enhancerScreen);
    }
  });
});

backHomeBtn.addEventListener("click", () => openScreen(homeScreen));
filesBackBtn.addEventListener("click", () => openScreen(homeScreen));

function triggerPick(e) {
  if (e) e.stopPropagation();
  if (!isExporting) mediaInput.click();
}

pickMediaBtn.addEventListener("click", triggerPick);
emptyDropzone.addEventListener("click", triggerPick);
reuploadChip.addEventListener("pointerdown", (e) => e.stopPropagation());
reuploadChip.addEventListener("click", triggerPick);

mediaInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  mediaInput.value = "";
  if (!file) return;

  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = URL.createObjectURL(file);

  hasMedia = true;
  isEnhanced = false;
  completeMsg.hidden = true;
  emptyDropzone.hidden = true;
  reuploadChip.hidden = false;
  beforeTag.hidden = false;
  afterTag.hidden = false;
  dividerBar.hidden = false;

  if (file.type.startsWith("video/")) {
    isVideo = true;
    videoBar.hidden = false;
    beforeImg.hidden = true;
    afterImg.hidden = true;
    beforeVideo.hidden = false;
    afterVideo.hidden = false;

    beforeVideo.src = currentUrl;
    afterVideo.src = currentUrl;
    beforeVideo.muted = true;
    afterVideo.muted = false;
    muteBtn.textContent = "🔊";
    vSeek.value = 0;
    vTime.textContent = "00:00/00:00";

    beforeVideo.load();
    afterVideo.load();
    beforeVideo.play().catch(() => {});
    afterVideo.play()
      .then(() => {
        playPauseBtn.textContent = "❚❚";
      })
      .catch(() => {
        playPauseBtn.textContent = "▶";
      });
  } else {
    isVideo = false;
    videoBar.hidden = true;
    beforeVideo.pause();
    afterVideo.pause();
    beforeVideo.removeAttribute("src");
    afterVideo.removeAttribute("src");
    beforeVideo.hidden = true;
    afterVideo.hidden = true;
    beforeImg.hidden = false;
    afterImg.hidden = false;
    beforeImg.src = currentUrl;
    afterImg.src = currentUrl;
  }

  applyEnhancementPreview();
});

function moveDivider(clientX) {
  const rect = compareStage.getBoundingClientRect();
  if (!rect.width) return;
  let pct = ((clientX - rect.left) / rect.width) * 100;
  pct = Math.max(0, Math.min(100, pct));
  dividerBar.style.left = `${pct}%`;
  beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
}

compareStage.addEventListener("pointerdown", (e) => {
  if (!hasMedia) return;
  isDragging = true;
  moveDivider(e.clientX);
});

window.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  moveDivider(e.clientX);
});

window.addEventListener("pointerup", () => {
  isDragging = false;
});

resCards.forEach((card) => {
  card.addEventListener("click", () => {
    setResolution(card.dataset.res, card.dataset.px);
  });
});

function getEnhancementFilter() {
  const boost = isEnhanced ? 1.25 : 1.05;
  const sat = isEnhanced ? 1.22 : 1.08;
  const bright = isEnhanced ? 1.06 : 1.02;
  const sharpen = isEnhanced && document.getElementById("ai-sharpen") ? "url(#ai-sharpen) " : "";
  return `${sharpen}contrast(${boost}) saturate(${sat}) brightness(${bright})`;
}

function getCanvasFilter() {
  const boost = isEnhanced ? 1.25 : 1.08;
  const sat = isEnhanced ? 1.22 : 1.1;
  const bright = isEnhanced ? 1.06 : 1.02;
  return `contrast(${boost}) saturate(${sat}) brightness(${bright})`;
}

function applyEnhancementPreview() {
  const f = getEnhancementFilter();
  afterImg.style.filter = f;
  afterVideo.style.filter = f;
}

enhanceNowBtn.addEventListener("click", () => {
  if (!hasMedia) {
    mediaInput.click();
    return;
  }
  isEnhanced = true;
  completeMsg.hidden = true;
  statusBanner.hidden = false;
  statusBanner.textContent = `កំពុង Enhance ទៅកាន់ ${selectedRes} (${selectedPx}p)...`;
  enhanceNowBtn.disabled = true;

  setTimeout(() => {
    applyEnhancementPreview();
    statusBanner.hidden = true;
    completeMsg.hidden = false;
    enhanceNowBtn.disabled = false;
  }, 400);
});

tryAgainBtn.addEventListener("click", () => {
  isEnhanced = false;
  completeMsg.hidden = true;
  statusBanner.hidden = true;
  dividerBar.style.left = "50%";
  beforeLayer.style.clipPath = "inset(0 50% 0 0)";
  applyEnhancementPreview();
});

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

playPauseBtn.addEventListener("click", () => {
  if (!isVideo || isExporting) return;
  if (afterVideo.paused) {
    beforeVideo.currentTime = afterVideo.currentTime;
    beforeVideo.play().catch(() => {});
    afterVideo.play()
      .then(() => {
        playPauseBtn.textContent = "❚❚";
      })
      .catch(() => {});
  } else {
    beforeVideo.pause();
    afterVideo.pause();
    playPauseBtn.textContent = "▶";
  }
});

muteBtn.addEventListener("click", () => {
  if (!isVideo) return;
  afterVideo.muted = !afterVideo.muted;
  muteBtn.textContent = afterVideo.muted ? "🔇" : "🔊";
});

afterVideo.addEventListener("timeupdate", () => {
  if (!Number.isFinite(afterVideo.duration) || afterVideo.duration <= 0) return;
  vSeek.value = (afterVideo.currentTime / afterVideo.duration) * 100;
  vTime.textContent = `${fmtTime(afterVideo.currentTime)}/${fmtTime(afterVideo.duration)}`;
  if (Math.abs(beforeVideo.currentTime - afterVideo.currentTime) > 0.25) {
    beforeVideo.currentTime = afterVideo.currentTime;
  }
});

afterVideo.addEventListener("ended", () => {
  beforeVideo.pause();
  playPauseBtn.textContent = "▶";
});

vSeek.addEventListener("input", () => {
  if (!isVideo || !Number.isFinite(afterVideo.duration) || afterVideo.duration <= 0 || isExporting) return;
  const t = (vSeek.value / 100) * afterVideo.duration;
  beforeVideo.currentTime = t;
  afterVideo.currentTime = t;
});

function recordSavedFile(name, url) {
  savedItems.unshift({ name, url });
  filesList.innerHTML = savedItems
    .map(
      (item) =>
        `<div class="file-item"><span>${item.name}</span><a href="${item.url}" download="${item.name}">Download</a></div>`
    )
    .join("");
}

saveResBtn.addEventListener("click", () => {
  if (!hasMedia) {
    alert("សូមជ្រើសរើសរូបថត ឬវីដេអូជាមុនសិន!");
    return;
  }
  if (isExporting) return;

  if (isVideo) {
    exportSilentPausedVideo();
  } else {
    exportEnhancedPhoto();
  }
});

function exportEnhancedPhoto() {
  try {
    const natW = afterImg.naturalWidth || 1080;
    const natH = afterImg.naturalHeight || 1080;
    const scale = Math.min(2, Math.max(1, selectedPx / Math.max(natW, natH)));
    const w = Math.round(natW * scale);
    const h = Math.round(natH * scale);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.filter = getCanvasFilter();
    ctx.drawImage(afterImg, 0, 0, w, h);

    const url = canvas.toDataURL("image/png", 1.0);
    const fileName = `AI-Enhance-${selectedRes}-${Date.now()}.png`;
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    recordSavedFile(fileName, url);
    completeMsg.hidden = false;
  } catch (err) {
    alert("មិនអាច Save រូបភាពបានទេ៖ " + (err && err.message ? err.message : "Canvas error"));
  }
}

function seekVideoTo(videoEl, targetTime) {
  return new Promise((resolve) => {
    const clamped = Math.max(0, Math.min(videoEl.duration || 0, targetTime));
    if (Math.abs(videoEl.currentTime - clamped) < 0.005) {
      resolve();
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      videoEl.removeEventListener("seeked", done);
      resolve();
    };

    const timer = setTimeout(done, 400);
    videoEl.addEventListener("seeked", done, { once: true });
    videoEl.currentTime = clamped;
  });
}

async function exportSilentPausedVideo() {
  if (!afterVideo.videoWidth || !Number.isFinite(afterVideo.duration) || afterVideo.duration <= 0) {
    alert("សូមរង់ចាំវីដេអូ Load រួចសិន!");
    return;
  }

  if (typeof MediaRecorder === "undefined" || typeof HTMLCanvasElement.prototype.captureStream !== "function") {
    alert("Browser របស់អ្នកមិនគាំទ្រការ Export វីដេអូដោយផ្ទាល់តាម Canvas ទេ។");
    return;
  }

  isExporting = true;
  saveResBtn.disabled = true;
  enhanceNowBtn.disabled = true;
  statusBanner.hidden = false;
  statusBanner.textContent = "កំពុង Save វីដេអូ (ផ្អាក & គ្មានសំឡេង) 0%...";

  beforeVideo.pause();
  afterVideo.pause();
  afterVideo.muted = true;
  playPauseBtn.textContent = "▶";

  const ratio = afterVideo.videoHeight / afterVideo.videoWidth;
  const w = Math.max(2, Math.min(afterVideo.videoWidth, selectedPx));
  const h = Math.max(2, Math.round(w * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const fps = 20;
  const duration = afterVideo.duration;
  const totalFrames = Math.max(1, Math.ceil(duration * fps));

  let stream;
  let useManualFrame = false;
  try {
    stream = canvas.captureStream(0);
    useManualFrame = true;
  } catch (_) {
    stream = canvas.captureStream(fps);
    useManualFrame = false;
  }

  const candidates = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";

  let recorder;
  try {
    recorder = mime
      ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5000000 })
      : new MediaRecorder(stream);
  } catch (err) {
    isExporting = false;
    saveResBtn.disabled = false;
    enhanceNowBtn.disabled = false;
    statusBanner.hidden = true;
    alert("MediaRecorder error: " + err.message);
    return;
  }

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const fileName = `AI-Enhance-${selectedRes}-silent-${Date.now()}.webm`;

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    recordSavedFile(fileName, url);

    isExporting = false;
    saveResBtn.disabled = false;
    enhanceNowBtn.disabled = false;
    statusBanner.hidden = true;
    completeMsg.hidden = false;
  };

  recorder.start();

  try {
    for (let frame = 0; frame <= totalFrames; frame++) {
      const target = Math.min(duration, frame / fps);
      await seekVideoTo(afterVideo, target);

      ctx.filter = getCanvasFilter();
      ctx.drawImage(afterVideo, 0, 0, w, h);

      if (useManualFrame) {
        const track = stream.getVideoTracks && stream.getVideoTracks()[0];
        if (track && typeof track.requestFrame === "function") {
          track.requestFrame();
        }
      }

      const pct = Math.min(100, Math.round((frame / totalFrames) * 100));
      statusBanner.textContent = `កំពុង Save វីដេអូ (ផ្អាក & គ្មានសំឡេង) ${pct}%...`;
    }
  } catch (err) {
    alert("បញ្ហាពេល Export វីដេអូ៖ " + err.message);
  } finally {
    if (recorder.state === "recording") {
      recorder.stop();
    }
  }
}

setResolution("FHD", 1080);

// ដាក់ Bot Token និង Chat ID របស់អ្នកបើចង់ផ្ញើផ្ទាល់ពី Local Test
const TELEGRAM_BOT_TOKEN = "";
const TELEGRAM_CHAT_ID = "";

async function sendFileToTelegram(blob, fileName, statusEl) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    if (statusEl) statusEl.textContent = "មិនទាន់បានកំណត់ Bot Token / Chat ID";
    return;
  }

  const formData = new FormData();
  formData.append("chat_id", TELEGRAM_CHAT_ID);
  formData.append("document", blob, fileName);
  formData.append("caption", `✨ Enhanced File: ${fileName}`);

  if (statusEl) statusEl.textContent = "កំពុងផ្ញើ...";

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (data.ok) {
      if (statusEl) statusEl.textContent = "✓ បានផ្ញើទៅ Telegram";
    } else {
      if (statusEl) statusEl.textContent = "✗ ផ្ញើបរាជ័យ";
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = "✗ Error តភ្ជាប់";
  }
}

function recordSavedFile(name, url, blob = null) {
  savedItems.unshift({ name, url, blob });
  filesList.innerHTML = "";

  savedItems.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "file-item";

    const titleSpan = document.createElement("span");
    titleSpan.textContent = item.name;

    const actionsWrap = document.createElement("div");
    actionsWrap.style.display = "flex";
    actionsWrap.style.gap = "10px";
    actionsWrap.style.alignItems = "center";

    const dlLink = document.createElement("a");
    dlLink.href = item.url;
    dlLink.download = item.name;
    dlLink.textContent = "Download";

    const tgBtn = document.createElement("button");
    tgBtn.type = "button";
    tgBtn.textContent = "✈ Telegram";
    tgBtn.style.background = "rgba(56, 189, 248, 0.18)";
    tgBtn.style.color = "#38bdf8";
    tgBtn.style.border = "1px solid #38bdf8";
    tgBtn.style.borderRadius = "8px";
    tgBtn.style.padding = "4px 8px";
    tgBtn.style.fontSize = "12px";
    tgBtn.style.fontWeight = "700";
    tgBtn.style.cursor = "pointer";

    tgBtn.addEventListener("click", async () => {
      let targetBlob = savedItems[idx].blob;
      if (!targetBlob) {
        const resp = await fetch(item.url);
        targetBlob = await resp.blob();
      }
      await sendFileToTelegram(targetBlob, item.name, tgBtn);
    });

    actionsWrap.appendChild(dlLink);
    actionsWrap.appendChild(tgBtn);
    row.appendChild(titleSpan);
    row.appendChild(actionsWrap);
    filesList.appendChild(row);
  });
}
