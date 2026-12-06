let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(frequency, duration, { type = 'sine', gain = 0.12, delay = 0 } = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);

  gainNode.gain.setValueAtTime(0.0001, start);
  gainNode.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playMoveSound(player, enabled = true) {
  if (!enabled) return;
  if (player === 'X') {
    playTone(520, 0.09, { type: 'triangle', gain: 0.11 });
  } else {
    playTone(392, 0.1, { type: 'sine', gain: 0.12 });
  }
}

export function playWinSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.18, { type: 'triangle', gain: 0.11, delay: idx * 0.075 });
  });
}

export function playTieSound(enabled = true) {
  if (!enabled) return;
  playTone(329.63, 0.16, { type: 'sine', gain: 0.09, delay: 0 });
  playTone(261.63, 0.22, { type: 'sine', gain: 0.09, delay: 0.12 });
}

export function playUiSound(enabled = true) {
  if (!enabled) return;
  playTone(460, 0.06, { type: 'sine', gain: 0.06 });
}
