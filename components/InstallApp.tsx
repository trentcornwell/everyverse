"use client";

import { useEffect, useState } from "react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

declare global {
  interface Window { __evInstallPrompt?: PromptEvent }
}

export default function InstallApp({ variant = "menu" }: { variant?: "menu" | "bar" }) {
  const [standalone, setStandalone] = useState(true);
  const [canPrompt, setCanPrompt] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    setStandalone(window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true);
    setIsIOS(/iphone|ipad|ipod/i.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1));
    setCanPrompt(Boolean(window.__evInstallPrompt));
    if ("serviceWorker" in nav) {
      nav.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      window.__evInstallPrompt = e as PromptEvent;
      setCanPrompt(true);
    };
    const onInstalled = () => { setStandalone(true); window.__evInstallPrompt = undefined; };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (standalone) return null;

  async function handleClick() {
    const promptEvent = window.__evInstallPrompt;
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setStandalone(true);
      window.__evInstallPrompt = undefined;
      setCanPrompt(false);
      return;
    }
    setShowHelp(true);
  }

  const label = canPrompt || !isIOS ? "Install App" : "Save to Home Screen";
  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={variant === "bar"
          ? "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-base font-semibold text-white"
          : "fleflex flex-none whitespace-nowrap x min-h-[52px] w-full items-center gap-2 rounded-lg px-3 text-left text-base font-medium text-accent hover:bg-canvas-panel lg:min-h-[48px] lg:w-auto lg:px-3 lg:text-sm"}
      >
        <span aria-hidden>⬇</span> {label}
      </button>
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Save EveryVerse to your home screen">
          <div className="w-full max-w-md rounded-2xl bg-canvas p-6 text-ink shadow-xl">
            <h2 className="text-xl font-bold">Save EveryVerse to your home screen</h2>
            {isIOS ? (
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed">
                <li>Tap the <strong>Share</strong> button in Safari (the square with an arrow pointing up).</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong>. EveryVerse will appear on your home screen like an app.</li>
              </ol>
            ) : (
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed">
                <li>Open your browser menu (⋮ or the address-bar install icon).</li>
                <li>Tap <strong>Install app</strong> or <strong>Add to Home Screen</strong>.</li>
                <li>Confirm, and EveryVerse will open like an app.</li>
              </ol>
            )}
            <button type="button" onClick={() => setShowHelp(false)} className="mt-6 flex min-h-[52px] w-full items-center justify-center rounded-lg bg-accent px-4 text-base font-semibold text-white">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
