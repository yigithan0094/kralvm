const windowsArea = document.getElementById("windows");
const startMenu = document.getElementById("start-menu");
const startButton = document.getElementById("start-button");
const taskbarApps = document.getElementById("taskbar-apps");

startButton.addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", (event) => {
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
      content: `
        <h2>KralVM Ayarları</h2>
        <p>🖱️ Fare desteği</p>
        <p>⌨️ Klavye desteği</p>
        <p>🖥️ Masaüstü ayarları</p>
        <p>ℹ️ KralVM 1.0</p>
      `
    }
  };

  const selected = apps[app];
  if (!selected) return;

  const win = document.createElement("section");
  win.className = "window";

  win.innerHTML = `
    <header class="window-header">
      <strong>${selected.title}</strong>
      <button class="window-close">✕</button>
    </header>
    <div class="window-content">${selected.content}</div>
  `;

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
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);
