/**
 * Alarma sonora/vibración/notificación para pedidos nuevos.
 * Los navegadores no permiten reproducir audio hasta que la persona interactúa
 * con la página: por eso existe el botón "Activar avisos" (unlockAlarm).
 */
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  return audioCtx;
}

export async function unlockAlarm(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    return ctx.state === "running";
  } catch {
    return false;
  }
}

export function isAlarmUnlocked(): boolean {
  return audioCtx?.state === "running";
}

/** Sirena de dos tonos (~1,6 s). */
export function playSiren(volume = 0.35): void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
  gain.gain.setValueAtTime(volume, now + 1.5);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  gain.connect(ctx.destination);

  const osc = ctx.createOscillator();
  osc.type = "square";
  for (let i = 0; i < 8; i++) {
    osc.frequency.setValueAtTime(i % 2 === 0 ? 988 : 659, now + i * 0.2);
  }
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 1.65);
}

export function vibrateAlarm(): void {
  try {
    navigator.vibrate?.([400, 150, 400, 150, 800]);
  } catch {
    // no soportado
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission !== "default") return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}

/** Notificación del sistema (usa el Service Worker si existe: necesario en Android). */
export async function showSystemNotification(title: string, body: string, tag: string): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  const options: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body,
    tag,
    requireInteraction: true,
    renotify: true,
    icon: "/icons/icon-192.svg",
    badge: "/icons/icon-192.svg",
    vibrate: [400, 150, 400, 150, 800],
  };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, options);
      return;
    }
    new Notification(title, options);
  } catch {
    // Algunos navegadores bloquean notificaciones fuera de HTTPS / PWA
  }
}
