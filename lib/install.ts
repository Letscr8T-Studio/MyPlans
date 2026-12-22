import { create } from "zustand";

/** Chrome's "install this app" offer. It only fires once per page load, so it is caught early and kept here. */
export interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: "accepted" | "dismissed" }> }
export const useInstall = create<{ ask: InstallEvent | null; done: boolean }>(() => ({ ask: null, done: false }));

export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isAndroid = () => /android/i.test(navigator.userAgent);

let listening = false;
export function listenForInstall() {
  if (listening) return;
  listening = true;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); useInstall.setState({ ask: e as InstallEvent }); });
  addEventListener("appinstalled", () => useInstall.setState({ ask: null, done: true }));
}

/** Shows Chrome's own install box. True when the person said yes. */
export async function install() {
  const ask = useInstall.getState().ask;
  if (!ask) return false;
  await ask.prompt();
  const ok = (await ask.userChoice)?.outcome === "accepted";
  useInstall.setState({ ask: null, done: ok });
  return ok;
}
