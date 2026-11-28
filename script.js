const windowsArea = document.getElementById("windows");
const startMenu = document.getElementById("start-menu");
const startButton = document.getElementById("start-button");
const taskbarApps = document.getElementById("taskbar-apps");
const desktopEl = document.getElementById("desktop");
const quickMouseToggle = document.getElementById("quick-mouse-toggle");
const virtualCursor = document.getElementById("virtual-cursor");
const wallpaperInput = document.getElementById("wallpaper-file-input");

const STORAGE_KEY = "kralvm_settings_v1";

const WALLPAPERS = [
  { id: "win10-blue", label: "Klasik Mavi", value: "linear-gradient(135deg, #0078d7 0%, #004e8c 100%)" },
  { id: "dark-slate", label: "Koyu Gece", value: "linear-gradient(135deg, #161b22 0%, #0d1117 100%)" },
  { id: "aurora-teal", label: "Turkuaz Mor", value: "linear-gradient(135deg, #0f766e 0%, #312e81 100%)" },
  { id: "sunset-amber", label: "Gün Batımı", value: "linear-gradient(135deg, #c2410c 0%, #7c2d12 100%)" }
];

const settings = loadSettings();
let highestZ = 10;

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      virtualMouse: Boolean(saved.virtualMouse),
      deviceMode: saved.deviceMode || "auto", // "auto" | "desktop" | "mobile"
      wallpaperType: saved.wallpaperType || "preset", // "preset" | "custom"
      wallpaperValue: saved.wallpaperValue || WALLPAPERS[0].value
    };
  } catch {
    return {
      virtualMouse: false,
      deviceMode: "auto",
      wallpaperType: "preset",
      wallpaperValue: WALLPAPERS[0].value
    };
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function applyWallpaper() {
  if (!desktopEl) return;
  if (settings.wallpaperType === "custom" && settings.wallpaperValue) {
    desktopEl.style.backgroundImage = `url("${settings.wallpaperValue}")`;
    desktopEl.style.backgroundSize = "cover";
    desktopEl.style.backgroundPosition = "center";
  } else {
    desktopEl.style.backgroundImage = settings.wallpaperValue || WALLPAPERS[0].value;
    desktopEl.style.backgroundSize = "";
    desktopEl.style.backgroundPosition = "";
  }
}

function resolveMode() {
  if (settings.deviceMode === "mobile" || settings.deviceMode === "desktop") {
    return settings.deviceMode;
  }
  const isTouchOrNarrow = window.matchMedia("(max-width: 768px)").matches || navigator.maxTouchPoints > 0;
  return isTouchOrNarrow ? "mobile" : "desktop";
}

function applyDeviceMode() {
  if (!desktopEl) return;
  const activeMode = resolveMode();
  desktopEl.classList.remove("mode-auto", "mode-desktop", "mode-mobile", "is-mobile", "is-desktop");
  desktopEl.classList.add(`mode-${settings.deviceMode}`, `is-${activeMode}`);
}

function applyVirtualMouse() {
  if (!virtualCursor) return;
  virtualCursor.hidden = !settings.virtualMouse;
  if (quickMouseToggle) {
    quickMouseToggle.classList.toggle("active", settings.virtualMouse);
    quickMouseToggle.setAttribute("aria-pressed", String(settings.virtualMouse));
  }
}

function toggleVirtualMouse(forceState) {
  settings.virtualMouse = typeof forceState === "boolean" ? forceState : !settings.virtualMouse;
  saveSettings();
  applyVirtualMouse();
  refreshOpenSettingsUI();
}

function setDeviceMode(mode) {
  settings.deviceMode = mode;
  saveSettings();
  applyDeviceMode();
  refreshOpenSettingsUI();
}

function setPresetWallpaper(cssValue) {
  settings.wallpaperType = "preset";
  settings.wallpaperValue = cssValue;
  saveSettings();
  applyWallpaper();
  refreshOpenSettingsUI();
}

function refreshOpenSettingsUI() {
  const settingsWin = windowsArea?.querySelector('[data-app-window="settings"]');
  if (!settingsWin) return;
  const body = settingsWin.querySelector(".window-content");
  if (body) {
    body.innerHTML = getSettingsHTML();
  }
}

function getSettingsHTML() {
  const activeMode = resolveMode();
  const presetButtons = WALLPAPERS.map((wp) => {
    const isSelected = settings.wallpaperType === "preset" && settings.wallpaperValue === wp.value;
    return `
      <button type="button" class="wp-chip ${isSelected ? "selected" : ""}" data-preset-wp="${encodeURIComponent(wp.value)}" style="background:${wp.value}">
        ${wp.label}
      </button>
    `;
  }).join("");

  return `
    <h2>KralVM Ayarları</h2>

    <section class="setting-group">
      <h3>🖱️ Sanal Mouse</h3>
      <p>Mobil ve masaüstü ekranda sanal imleci açıp kapatabilirsin.</p>
      <button type="button" id="settings-toggle-mouse" class="action-btn">
        ${settings.virtualMouse ? "Sanal Mouse: AÇIK (Kapat)" : "Sanal Mouse: KAPALI (Aç)"}
      </button>
    </section>

    <section class="setting-group">
      <h3>📱💻 Cihaz & Görünüm Modu</h3>
      <p>Şu an aktif mod: <strong>${activeMode === "mobile" ? "Mobil / Dokunmatik" : "Bilgisayar / Laptop"}</strong></p>
      <div class="mode-buttons">
        <button type="button" class="mode-btn ${settings.deviceMode === "auto" ? "active" : ""}" data-set-mode="auto">Otomatik</button>
        <button type="button" class="mode-btn ${settings.deviceMode === "desktop" ? "active" : ""}" data-set-mode="desktop">Bilgisayar / Laptop</button>
        <button type="button" class="mode-btn ${settings.deviceMode === "mobile" ? "active" : ""}" data-set-mode="mobile">Mobil</button>
      </div>
    </section>

    <section class="setting-group">
      <h3>🖼️ Arka Plan Ayarla</h3>
      <div class="wp-grid">${presetButtons}</div>
      <button type="button" id="settings-upload-wp" class="action-btn" style="margin-top:10px">
        📁 Cihazdan Resim Seç
      </button>
      <p class="hint-text">ℹ️ KralVM 1.0 • Ayarlar otomatik kaydedilir.</p>
    </section>
  `;
}

if (quickMouseToggle) {
  quickMouseToggle.addEventListener("click", () => toggleVirtualMouse());
}

document.addEventListener("pointermove", (event) => {
  if (!settings.virtualMouse || !virtualCursor || virtualCursor.hidden) return;
  virtualCursor.style.left = event.clientX + "px";
  virtualCursor.style.top = event.clientY + "px";
});

document.addEventListener("pointerdown", (event) => {
  if (!settings.virtualMouse || !virtualCursor || virtualCursor.hidden) return;
  virtualCursor.style.left = event.clientX + "px";
  virtualCursor.style.top = event.clientY + "px";
  virtualCursor.classList.remove("clicking");
  void virtualCursor.offsetWidth;
  virtualCursor.classList.add("clicking");
});

if (wallpaperInput) {
  wallpaperInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert("Lütfen 3 MB'tan küçük bir resim seç kanka.");
      wallpaperInput.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      settings.wallpaperType = "custom";
      settings.wallpaperValue = String(reader.result);
      saveSettings();
      applyWallpaper();
      refreshOpenSettingsUI();
    };
    reader.readAsDataURL(file);
    wallpaperInput.value = "";
  });
}

startButton.addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", (event) => {
  const toggleBtn = event.target.closest("#settings-toggle-mouse");
  if (toggleBtn) {
    toggleVirtualMouse();
    return;
  }

  const modeBtn = event.target.closest("[data-set-mode]");
  if (modeBtn) {
    setDeviceMode(modeBtn.dataset.setMode);
    return;
  }

  const presetBtn = event.target.closest("[data-preset-wp]");
  if (presetBtn) {
    setPresetWallpaper(decodeURIComponent(presetBtn.dataset.presetWp));
    return;
  }

  const uploadWpBtn = event.target.closest("#settings-upload-wp");
  if (uploadWpBtn && wallpaperInput) {
    wallpaperInput.click();
    return;
  }

  const appButton = event.target.closest("[data-app]");
  if (appButton) {
    openApp(appButton.dataset.app);
    startMenu.hidden = true;
  }
});

function openApp(app) {
  const apps = {
    explorer: {
      title: "Dosya Gezgini",
      content: `
        <h2>Bu Bilgisayar</h2>
        <p>📁 Android Dosyaları</p>
        <p>📁 Belgeler</p>
        <p>📁 İndirilenler</p>
        <p>📁 Resimler</p>
        <p style="margin-top:15px;color:#666">
          Gerçek dosya erişimi sonraki sürümde eklenecek.
        </p>
      `
    },

    browser: {
      title: "İnternet",
      content: `
        <h2>İnternet Tarayıcısı</h2>
        <p>Gerçek web tarayıcısı entegrasyonu hazırlanıyor.</p>
        <input id="web-address"
          placeholder="https://example.com"
          style="width:100%;padding:12px;margin-top:15px">
        <button onclick="openWebsite()"
          style="padding:10px;margin-top:8px">
          Git
        </button>
        <div id="browser-result"></div>
      `
    },

    settings: {
      title: "Ayarlar",
      content: getSettingsHTML()
    }
  };

  const selected = apps[app];
  if (!selected) return;

  const win = document.createElement("section");
  win.className = "window";
  win.dataset.appWindow = app;
  win.style.zIndex = String(++highestZ);

  win.innerHTML = `
    <header class="window-header">
      <strong>${selected.title}</strong>
      <button type="button" class="window-close">✕</button>
    </header>
    <div class="window-content">${selected.content}</div>
  `;

  win.addEventListener("pointerdown", () => {
    win.style.zIndex = String(++highestZ);
  });

  win.querySelector(".window-close").addEventListener("click", () => {
    win.remove();
  });

  windowsArea.appendChild(win);
  makeDraggable(win);
}

function openWebsite() {
  const input = document.getElementById("web-address");
  if (!input) return;

  let address = input.value.trim();

  if (!address) return;

  if (!/^https?:\/\//i.test(address)) {
    address = "https://" + address;
  }

  window.open(address, "_blank", "noopener");
}

function makeDraggable(win) {
  const header = win.querySelector(".window-header");
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originalX = 0;
  let originalY = 0;

  header.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    if (desktopEl?.classList.contains("is-mobile")) return;

    dragging = true;
    startX = event.clientX;
    startY = event.clientY;

    const rect = win.getBoundingClientRect();
    originalX = rect.left;
    originalY = rect.top;

    header.setPointerCapture(event.pointerId);
  });

  header.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const x = originalX + event.clientX - startX;
    const y = originalY + event.clientY - startY;

    win.style.left = Math.max(0, x) + "px";
    win.style.top = Math.max(0, y) + "px";
  });

  header.addEventListener("pointerup", () => {
    dragging = false;
  });

  header.addEventListener("pointercancel", () => {
    dragging = false;
  });
}

function updateClock() {
  const clockEl = document.getElementById("clock");
  if (!clockEl) return;
  clockEl.textContent = new Date().toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

window.addEventListener("resize", applyDeviceMode);

applyWallpaper();
applyDeviceMode();
applyVirtualMouse();
updateClock();
setInterval(updateClock, 1000);
