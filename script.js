const screens = [...document.querySelectorAll(".screen")];
const progressBar = document.getElementById("progressBar");
const stepLabel = document.getElementById("stepLabel");
let currentScreen = 0;
let hasSignature = false;
let fingerprintDone = false;

function showScreen(index) {
  currentScreen = index;
  screens.forEach((screen, i) => screen.classList.toggle("active", i === index));
  progressBar.style.width = `${((index + 1) / 5) * 100}%`;
  stepLabel.textContent = `${String(index + 1).padStart(2, "0")} / 05`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("startBtn").addEventListener("click", () => showScreen(1));
document.getElementById("agreeBtn").addEventListener("click", () => showScreen(2));
document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => showScreen(Math.max(0, currentScreen - 1)));
});

const canvas = document.getElementById("signatureCanvas");
const context = canvas.getContext("2d");
context.strokeStyle = "#a9436b";
context.lineWidth = 5;
context.lineCap = "round";
context.lineJoin = "round";
let drawing = false;

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}
canvas.addEventListener("pointerdown", event => {
  drawing = true;
  hasSignature = true;
  canvas.setPointerCapture(event.pointerId);
  const point = getCanvasPoint(event);
  context.beginPath();
  context.moveTo(point.x, point.y);
});
canvas.addEventListener("pointermove", event => {
  if (!drawing) return;
  const point = getCanvasPoint(event);
  context.lineTo(point.x, point.y);
  context.stroke();
});
["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
  canvas.addEventListener(type, () => drawing = false);
});

document.getElementById("clearSignature").addEventListener("click", () => {
  context.clearRect(0, 0, canvas.width, canvas.height);
  hasSignature = false;
});
document.getElementById("signatureNext").addEventListener("click", () => {
  const name = document.getElementById("personName").value.trim();
  if (!name) {
    alert("اول اسمت رو بنویس 💗");
    document.getElementById("personName").focus();
    return;
  }
  if (!hasSignature) {
    alert("یه امضای کوچولو هم لازمه ✍️");
    return;
  }
  showScreen(3);
});

const fingerPad = document.getElementById("fingerPad");
const scanPanel = document.getElementById("scanPanel");
const scanProgress = document.getElementById("scanProgress");
const scanLabel = document.getElementById("scanLabel");
let scanTimer = null;

fingerPad.addEventListener("click", () => {
  if (fingerprintDone || scanTimer) return;

  fingerPad.classList.add("scanning");
  scanPanel.classList.add("visible");
  document.getElementById("fingerStatus").textContent = "اثر انگشت دریافت شد؛ در حال بررسی...";
  const stages = [
    [18, "در حال خواندن خطوط اثر انگشت..."],
    [42, "بررسی الگوی ثبت‌شده..."],
    [67, "تطبیق اطلاعات..."],
    [88, "تقریباً آماده‌ایم..."],
    [100, "بررسی با موفقیت انجام شد! 💗"]
  ];
  let index = 0;

  const advanceScan = () => {
    const [percent, label] = stages[index];
    scanProgress.style.width = `${percent}%`;
    scanLabel.textContent = label;
    index += 1;

    if (index < stages.length) {
      scanTimer = window.setTimeout(advanceScan, 650);
    } else {
      scanTimer = null;
      fingerprintDone = true;
      fingerPad.classList.remove("scanning");
      fingerPad.classList.add("done");
      document.getElementById("fingerStatus").textContent = "همه‌چیز آماده‌ست. نتیجه رو ببین! ✨";
      document.getElementById("finishBtn").disabled = false;
    }
  };

  scanTimer = window.setTimeout(advanceScan, 250);
});

document.getElementById("finishBtn").addEventListener("click", () => {
  const name = document.getElementById("personName").value.trim();
  document.getElementById("finalName").textContent = name;
  document.getElementById("finalDate").textContent = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric", month: "long", day: "numeric"
  }).format(new Date());
  showScreen(4);
  launchConfetti();
});

const audio = document.getElementById("celebrationAudio");
const musicBtn = document.getElementById("musicBtn");
const musicStatus = document.getElementById("musicStatus");

musicBtn.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      musicBtn.innerHTML = '<span class="music-icon">Ⅱ</span> توقف آهنگ';
      musicStatus.textContent = "در حال پخش موسیقی...";
    } catch (error) {
      musicStatus.textContent = "پخش نشد؛ اتصال اینترنت یا دسترسی به لینک آهنگ رو بررسی کن.";
    }
  } else {
    audio.pause();
    musicBtn.innerHTML = '<span class="music-icon">♫</span> ادامه آهنگ';
    musicStatus.textContent = "موسیقی متوقف شد.";
  }
});
audio.addEventListener("ended", () => {
  musicBtn.innerHTML = '<span class="music-icon">♫</span> پخش دوباره آهنگ';
  musicStatus.textContent = "موسیقی به پایان رسید.";
});

document.getElementById("replayBtn").addEventListener("click", () => {
  audio.pause();
  audio.currentTime = 0;
  musicBtn.innerHTML = '<span class="music-icon">♫</span> پخش آهنگ';
  musicStatus.textContent = "آهنگ مخصوص این لحظه آماده‌ست.";
  context.clearRect(0, 0, canvas.width, canvas.height);
  hasSignature = false;
  fingerprintDone = false;
  if (scanTimer) window.clearTimeout(scanTimer);
  scanTimer = null;
  fingerPad.classList.remove("done", "scanning");
  scanPanel.classList.remove("visible");
  scanProgress.style.width = "0%";
  scanLabel.textContent = "آماده‌سازی اسکن...";
  document.getElementById("fingerStatus").textContent = "انگشتت رو روی مهر بزن تا بررسی شروع بشه...";
  document.getElementById("finishBtn").disabled = true;
  document.getElementById("personName").value = "";
  showScreen(0);
});

function launchConfetti() {
  const colors = ["#d77e9f", "#f2bfd0", "#f7dce6", "#bd6688", "#fff"];
  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 1.1}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(piece);
    window.setTimeout(() => piece.remove(), 4400);
  }
}
