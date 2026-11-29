
const desktop = document.getElementById("desktop");
const windowsArea = document.getElementById("windows");
const taskbarApps = document.getElementById("taskbar-apps");
const startMenu = document.getElementById("start-menu");

let windowCount = 0;
let activeWindow = null;

const settings = {
  wallpaper: localStorage.getItem("kralvm_wallpaper") || "",
  cursor: false
};

const wallpapers = [
  ["Windows Mavi", "linear-gradient(135deg,#0878c9,#172d66)"],
  ["Gece", "linear-gradient(135deg,#101020,#303050)"],
  ["Turkuaz", "linear-gradient(135deg,#008b8b,#003f55)"],
  ["Gün Batımı", "linear-gradient(135deg,#ff9966,#663399)"],
  ["Mor", "linear-gradient(135deg,#654ea3,#eaafc8)"],
  ["Siyah", "#101010"]
];

function setWallpaper(value) {
  desktop.style.background = value;
  desktop.style.backgroundSize = "cover";
  desktop.style.backgroundPosition = "center";
  settings.wallpaper = value;
  localStorage.setItem("kralvm_wallpaper", value);
}

if (settings.wallpaper) {
  setWallpaper(settings.wallpaper);
}

function openApp(app) {
  startMenu.hidden = true;

  const existing = document.querySelector(
    `.window[data-app="${app}"]`
  );

  if (existing) {
    existing.style.display = "flex";
    focusWindow(existing);
    return;
  }

  const titles = {
    explorer: "Dosya Gezgini",
    browser: "Kral Browser",
    settings: "Ayarlar"
  };

  const win = document.createElement("section");
  win.className = "window";
  win.dataset.app = app;
  win.style.zIndex = ++windowCount;

  win.innerHTML = `
    <header class="window-header">
      <span class="window-title">${titles[app]}</span>
      <div class="window-controls">
        <button data-action="minimize">−</button>
        <button data-action="maximize">□</button>
        <button class="close" data-action="close">×</button>
      </div>
    </header>
    <div class="window-content">${getAppContent(app)}</div>
  `;

  windowsArea.appendChild(win);
  taskbarApps.insertAdjacentHTML("beforeend", `
    <button class="task-app" data-task="${app}">
      ${titles[app]}
    </button>
  `);

  focusWindow(win);
  makeDraggable(win);
}

function getAppContent(app) {
  if (app === "settings") {
    return `
      <h2>Ayarlar</h2>
      <p>KralVM masaüstünü kişiselleştir.</p>

      <div class="setting-group">
        <h3>Arka plan seç</h3>
        <div class="wp-grid">
          ${wallpapers.map((w, i) => `
            <button class="wp-chip"
              data-wallpaper="${i}"
              style="background:${w[1]};color:white">
              ${w[0]}
            </button>
          `).join("")}
        </div>
        <button class="action-btn" data-action="custom-wallpaper">
          Cihazdan fotoğraf seç
        </button>
        <button class="wp-chip" data-action="reset-wallpaper">
          Varsayılana dön
        </button>
      </div>

      <div class="setting-group">
        <h3>Sistem</h3>
        <p>KralVM 2.0</p>
        <button class="action-btn" data-action="toggle-cursor">
          Sanal imleci aç/kapat
        </button>
      </div>
    `;
  }

  if (app === "explorer") {
    return `
      <h2>Dosya Gezgini</h2>
      <p>Bu web sürümü seçtiğin dosyaları açabilir.</p>
      <div class="setting-group">
        <h3>Hızlı erişim</h3>
        <p>📁 Belgeler</p>
        <p>🖼️ Resimler</p>
        <p>📥 İndirilenler</p>
        <p>💾 Cihaz dosyaları</p>
      </div>
      <button class="action-btn" data-action="pick-file">
        Dosya seç
      </button>
      <p id="selected-file"></p>
    `;
  }

  if (app === "browser") {
    return `
      <h2>Kral Browser</h2>
      <form id="browser-form">
        <input class="browser-address"
          id="browser-url"
          placeholder="https://example.com"
          value="https://example.com">
        <button class="action-btn">Git</button>
      </form>
      <p>Not: Bazı siteler iframe içinde açılmayı engeller.</p>
      <iframe class="browser-frame"
        id="browser-frame"
        sandbox="allow-forms allow-scripts allow-same-origin allow-popups">
      </iframe>
    `;
  }
}

document.addEventListener("click", event => {
  const appButton = event.target.closest("[data-app]");
  if (appButton) {
    openApp(appButton.dataset.app);
    return;
  }

  const taskButton = event.target.closest("[data-task]");
  if (taskButton) {
    const win = document.querySelector(
      `.window[data-app="${taskButton.dataset.task}"]`
    );
    if (win) {
      win.style.display =
        win.style.display === "none" ? "flex" : "none";
      focusWindow(win);
    }
    return;
  }

  const wallpaperButton = event.target.closest("[data-wallpaper]");
  if (wallpaperButton) {
    const wallpaper = wallpapers[Number(wallpaperButton.dataset.wallpaper)];
    if (wallpaper) setWallpaper(wallpaper[1]);
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;

  const win = action.closest(".window");
  const command = action.dataset.action;

  if (command === "close" && win) {
    const app = win.dataset.app;
    win.remove();
    document.querySelector(`[data-task="${app}"]`)?.remove();
  }

  if (command === "minimize" && win) {
    win.style.display = "none";
  }

  if (command === "maximize" && win) {
    win.classList.toggle("maximized");
  }

  if (command === "custom-wallpaper") {
    document.getElementById("wallpaper-file-input").click();
  }

  if (command === "reset-wallpaper") {
    localStorage.removeItem("kralvm_wallpaper");
    setWallpaper(wallpapers[0][1]);
  }

  if (command === "toggle-cursor") {
    settings.cursor = !settings.cursor;
    document.getElementById("virtual-cursor").hidden =
      !settings.cursor;
  }

  if (command === "pick-file") {
    document.getElementById("local-file-input").click();
  }
});

function focusWindow(win) {
  activeWindow = win;
  document.querySelectorAll(".window").forEach(w => {
    w.style.zIndex = w === win ? ++windowCount : w.style.zIndex;
  });
}

function makeDraggable(win) {
  const header = win.querySelector(".window-header");
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  header.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    if (win.classList.contains("maximized")) return;

    dragging = true;
    offsetX = event.clientX - win.offsetLeft;
    offsetY = event.clientY - win.offsetTop;
    header.setPointerCapture(event.pointerId);
    focusWindow(win);
  });

  header.addEventListener("pointermove", event => {
    if (!dragging) return;
    win.style.left = `${event.clientX - offsetX}px`;
    win.style.top = `${event.clientY - offsetY}px`;
  });

  header.addEventListener("pointerup", () => {
    dragging = false;
  });
}

document.getElementById("start-button").addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
});

document.getElementById("restart-button").addEventListener("click", () => {
  location.reload();
});

document.getElementById("show-desktop").addEventListener("click", () => {
  document.querySelectorAll(".window").forEach(win => {
    win.style.display = "none";
  });
});

document.getElementById("wallpaper-file-input").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Lütfen bir resim seç.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert("Resim en fazla 2 MB olabilir.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    setWallpaper(`url("${reader.result}")`);
  };
  reader.readAsDataURL(file);
});

document.getElementById("local-file-input").addEventListener("change", event => {
  const file = event.target.files[0];
  if (file) {
    document.getElementById("selected-file").textContent =
      "Seçilen dosya: " + file.name;
  }
});

document.addEventListener("submit", event => {
  if (event.target.id !== "browser-form") return;
  event.preventDefault();

  let url = document.getElementById("browser-url").value.trim();
  if (!url) return;

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  document.getElementById("browser-frame").src = url;
});

document.getElementById("task-search").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    const query = event.target.value.toLowerCase();

    const apps = {
      dosya: "explorer",
      browser: "browser",
      tarayıcı: "browser",
      ayarlar: "settings"
    };

    if (apps[query]) openApp(apps[query]);
  }
});

document.getElementById("start-search").addEventListener("input", event => {
  const query = event.target.value.toLowerCase();

  document.querySelectorAll(".start-apps button").forEach(button => {
    button.hidden = !button.textContent.toLowerCase().includes(query);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !startMenu.hidden) {
    startMenu.hidden = true;
  }

  if (event.key === "Meta" || (event.ctrlKey && event.key === "Escape")) {
    event.preventDefault();
    startMenu.hidden = !startMenu.hidden;
  }

  if (event.altKey && event.key === "F4" && activeWindow) {
    activeWindow.querySelector('[data-action="close"]')?.click();
  }

  if (event.metaKey && event.key.toLowerCase() === "e") {
    openApp("explorer");
  }
});

document.addEventListener("pointermove", event => {
  const cursor = document.getElementById("virtual-cursor");
  if (!cursor.hidden) {
    cursor.style.left = event.clientX + "px";
    cursor.style.top = event.clientY + "px";
  }
});

function updateClock() {
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);

// Dosya seçme girişleri
const wallpaperInput = document.getElementById("wallpaper-file-input");
const fileInput = document.createElement("input");
fileInput.type = "file";
fileInput.id = "local-file-input";
fileInput.hidden = true;
document.body.appendChild(fileInput);
