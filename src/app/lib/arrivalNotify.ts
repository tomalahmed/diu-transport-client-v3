import type { ArrivalAlertEvent } from './types';

type NotificationPermissionResult = NotificationPermission | 'unsupported';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  const AudioContextCtor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextCtor();
  }

  return audioContext;
}

export function unlockArrivalSound() {
  const context = getAudioContext();

  if (context && context.state === 'suspended') {
    void context.resume();
  }
}

export function armArrivalSoundUnlock() {
  const unlock = () => {
    unlockArrivalSound();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };

  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
}

export function playArrivalSound() {
  const context = getAudioContext();

  if (!context || context.state !== 'running') {
    return;
  }

  const start = context.currentTime;
  const notes = [784, 1046.5];

  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const noteStart = start + index * 0.14;

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, noteStart);
    gain.gain.exponentialRampToValueAtTime(0.12, noteStart + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.42);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(noteStart);
    oscillator.stop(noteStart + 0.45);
  });
}

export async function requestArrivalNotificationPermission(): Promise<NotificationPermissionResult> {
  if (typeof Notification === 'undefined') {
    return 'unsupported';
  }

  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission;
  }

  return Notification.requestPermission();
}

export function arrivalPermissionNote(permission: NotificationPermissionResult) {
  if (permission === 'granted') {
    return 'A sound and a browser notification will fire when the bus arrives. Keep this tab open.';
  }

  if (permission === 'denied') {
    return 'Browser notifications are blocked. A sound and an in-app alert still play while this tab is open.';
  }

  if (permission === 'unsupported') {
    return 'This browser cannot show system notifications. A sound and an in-app alert still play while this tab is open.';
  }

  return 'A sound will play in this tab when the bus arrives.';
}

export function arrivalWaypointLine(event: ArrivalAlertEvent) {
  const parts = [
    event.currentLocation ? `Currently: ${event.currentLocation}` : null,
    event.nextStop ? `Next: ${event.nextStop}` : null,
    event.eta ? `ETA ${event.eta}` : null,
  ].filter(Boolean);
  return parts.join(' · ');
}

export function showArrivalNotification(event: ArrivalAlertEvent) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return;
  }

  const inBackground = document.visibilityState === 'hidden';
  const waypoint = arrivalWaypointLine(event);
  const title =
    event.phase === 'approaching'
      ? 'DIU Transport — Bus approaching'
      : 'DIU Transport — Bus arriving';

  try {
    const notification = new Notification(title, {
      body: [event.message, event.route, waypoint].filter(Boolean).join(' · '),
      tag: `arrival-${event.busId}-${event.stopName}`,
      silent: !inBackground,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch {
    // The permission can change between the check and the constructor.
  }
}
