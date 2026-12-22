// The game keeps its original canvas and controls. This panel only manages
// an optional, separately stored copy of the currently offered public build.
if (window.isSecureContext && "serviceWorker" in navigator && !location.search) {
  const panel = document.createElement("aside");
  panel.id = "offline-panel";
  panel.setAttribute("aria-label", "离线试玩");
  panel.innerHTML = `
    <button type="button" data-offline-download>下载离线版</button>
    <span role="status" data-offline-status></span>
    <div data-offline-progress hidden>
      <progress aria-label="离线版下载进度"></progress>
      <span aria-hidden="true"></span>
    </div>
    <button type="button" data-offline-clear hidden>清除缓存，使用在线版</button>
  `;
  const style = document.createElement("style");
  style.textContent = `
    #offline-panel { position: fixed; z-index: 6; inset-block-start: max(.4rem, env(safe-area-inset-top));
      inset-inline-end: max(.4rem, env(safe-area-inset-right)); display: grid; justify-items: end;
      gap: .3rem; max-inline-size: min(18rem, calc(100vw - 1rem)); padding: .2rem;
      color: #fff; text-align: end; font: .86rem/1.3 system-ui, sans-serif; }
    /* The optional web utility must never obscure the original selector,
       match intro, combat HUD or paused scene. It returns to the title. */
    body:has(#duel[data-offline-panel-scene="game"]) #offline-panel { display: none; }
    #offline-panel :is(button, [data-offline-status], [data-offline-progress]) {
      border: 1px solid #666; border-radius: .35rem; background: #141414; color: inherit;
      padding: .3rem .55rem; }
    #offline-panel button { min-height: 2.4rem; font: inherit; cursor: pointer; }
    #offline-panel button:disabled { cursor: default; opacity: .75; }
    #offline-panel button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    #offline-panel progress { inline-size: 6.5rem; vertical-align: middle; }
    #offline-panel [hidden], #offline-panel [data-offline-status]:empty { display: none !important; }
  `;
  document.head.append(style);
  document.body.append(panel);
  const download = panel.querySelector("[data-offline-download]");
  const clear = panel.querySelector("[data-offline-clear]");
  const status = panel.querySelector("[data-offline-status]");
  const meter = panel.querySelector("[data-offline-progress]");
  const bar = meter.querySelector("progress");
  const percent = meter.querySelector("span");
  const mb = bytes => Number.isFinite(bytes) && bytes > 0 ? `（约 ${Math.round(bytes / 1e6)} MB）` : "";
  const errors = {
    busy: "另一个标签页正在下载，请稍后再试。",
    network: "下载未完成，请联网后重试。",
    quota: "浏览器存储空间不足，请释放空间后重试。",
    unsupported: "当前浏览器无法保存离线版，仍可在线试玩。",
  };
  const announcedMb = document.querySelector("script[src$='/offline-panel.mjs']")?.dataset.offlineMb ?? "";
  let inFlight = false;
  let ready = false;
  let size = /^[1-9][0-9]{0,3}$/.test(announcedMb) ? Number(announcedMb) * 1e6 : 0;

  // Space and Enter still activate native buttons, but not the title/combat
  // keyboard handlers on window at the same time.
  for (const keyEvent of ["keydown", "keyup"]) {
    panel.addEventListener(keyEvent, event => event.stopPropagation());
  }

  function reflect() {
    panel.dataset.ready = status.dataset.ready = String(ready);
    download.hidden = ready;
    download.disabled = clear.disabled = inFlight;
    clear.hidden = !ready;
    download.textContent = "下载离线版" + mb(size);
    status.title = ready ? "浏览器可能清理离线缓存；清理网站数据后需要重新下载。" : "";
  }

  async function activeWorker(registration) {
    if (registration.active) return registration.active;
    // ServiceWorkerContainer.ready never rejects, including a failed install.
    // Keep the button retryable if the worker script cannot activate.
    let timer;
    try {
      const ready = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("离线服务未激活")), 15000);
        }),
      ]);
      return ready.active;
    } finally {
      clearTimeout(timer);
    }
  }

  function request(worker, type, onProgress) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let timer;
      const close = () => {
        clearTimeout(timer);
        channel.port1.close();
      };
      const refresh = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          close();
          reject(new Error("离线服务未响应"));
        }, type === "download" ? 90000 : 10000);
      };
      channel.port1.onmessage = ({ data }) => {
        if (data?.type === "progress") {
          refresh();
          onProgress?.(data);
          return;
        }
        if (["status", "cleared", "error"].includes(data?.type)) {
          close();
          resolve(data);
        }
      };
      refresh();
      try {
        worker.postMessage({ type }, [channel.port2]);
      } catch (error) {
        close();
        channel.port2.close();
        reject(error);
      }
    });
  }

  function display(result) {
    if (result.type === "error") {
      status.textContent = errors[result.reason] ?? errors.network;
    } else if (result.type === "status") {
      ready = result.ready === true;
      if (Number.isFinite(result.bytes) && result.bytes > 0) size = result.bytes;
      status.textContent = ready ? "离线可玩。下次用同一浏览器打开。" : "";
    } else if (result.type === "cleared") {
      ready = false;
      status.textContent = "离线缓存已清除。";
    }
  }

  async function run(type) {
    if (inFlight) return;
    inFlight = true;
    reflect();
    try {
      let registration;
      if (type === "download") {
        navigator.storage?.persist?.().catch(() => {});
        status.textContent = "正在准备下载，请保持页面打开。";
        meter.hidden = false;
        bar.removeAttribute("value");
        percent.textContent = "";
        registration = await navigator.serviceWorker.register(new URL("./offline-worker.mjs", import.meta.url), { type: "module" });
      } else {
        registration = await navigator.serviceWorker.getRegistration();
        if (!registration) return;
      }
      const worker = await activeWorker(registration);
      if (!worker) throw new Error("离线服务不可用");
      const result = await request(worker, type, ({ done, total, bytesDone, bytes }) => {
        const useBytes = Number.isFinite(bytesDone) && Number.isFinite(bytes) && bytes > 0;
        const count = useBytes ? bytesDone : done;
        const whole = useBytes ? bytes : total;
        if (!Number.isFinite(count) || !Number.isFinite(whole) || whole <= 0) return;
        bar.max = whole;
        bar.value = Math.min(Math.max(0, count), whole);
        percent.textContent = `${Math.floor(bar.value / whole * 100)}%`;
      });
      display(result);
      if (result.type === "cleared") {
        if (navigator.onLine) location.reload();
        else status.textContent = "离线缓存已清除。请联网后重新打开。";
      }
    } catch {
      if (type === "download") status.textContent = errors.network;
      if (type === "clear") status.textContent = "暂时无法清除缓存，请重试。";
    } finally {
      inFlight = false;
      meter.hidden = true;
      reflect();
    }
  }

  download.addEventListener("click", () => void run("download"));
  clear.addEventListener("click", () => void run("clear"));
  void run("status");
}
