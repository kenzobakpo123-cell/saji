"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const TIP_KEY = "saji-ios-tip";
const TIP_EVENT = "saji-ios-tip-change";

function subscribeTip(callback: () => void) {
  window.addEventListener(TIP_EVENT, callback);
  return () => window.removeEventListener(TIP_EVENT, callback);
}

function getTipSnapshot() {
  const ios = /iPad|iPhone|iPod/.test(window.navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  return ios && !standalone && window.localStorage.getItem(TIP_KEY) !== "done";
}

export function PwaRegister() {
  const [prompt, setPrompt] = useState<Event | null>(null);
  const showIosTip = useSyncExternalStore(subscribeTip, getTipSnapshot, () => false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!prompt && !showIosTip) return null;

  return (
    <div className="pwa-tip" role="status">
      {prompt ? (
        <>
          <span>Pasang Saji di layar utama supaya lebih cepat dibuka saat memasak.</span>
          <button
            type="button"
            onClick={() => {
              const install = prompt as Event & { prompt?: () => Promise<void> };
              void install.prompt?.();
              setPrompt(null);
            }}
          >
            Pasang
          </button>
          <button type="button" className="pwa-tip-close" onClick={() => setPrompt(null)} aria-label="Tutup">
            ×
          </button>
        </>
      ) : (
        <>
          <span>Di iPhone: tombol Bagikan → Tambahkan ke Layar Utama.</span>
          <button
            type="button"
            className="pwa-tip-close"
            aria-label="Tutup"
            onClick={() => {
              window.localStorage.setItem(TIP_KEY, "done");
              window.dispatchEvent(new Event(TIP_EVENT));
            }}
          >
            ×
          </button>
        </>
      )}
    </div>
  );
}
