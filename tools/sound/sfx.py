"""Synthesises original sound effects (no samples, no third-party rights) as 44.1 kHz WAV."""
import math
import random
import struct
import sys
import wave

SR = 44100
random.seed(7)


def write(path, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = 0.85 / peak
    with wave.open(path, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(s * scale * 32767)) for s in samples))


def buf(seconds):
    return [0.0] * int(SR * seconds)


def add_partial(out, start, freq, amp, decay, attack=0.004, detune=0.0):
    s0 = int(start * SR)
    for i in range(s0, len(out)):
        t = (i - s0) / SR
        env = min(1.0, t / attack) * math.exp(-t / decay)
        if env < 1e-4 and t > attack:
            break
        out[i] += amp * env * math.sin(2 * math.pi * freq * t + detune * math.sin(2 * math.pi * 2.3 * t))


def add_noise(out, start, length, amp, decay, lowpass=0.5):
    s0 = int(start * SR)
    prev = 0.0
    for i in range(s0, min(len(out), s0 + int(length * SR))):
        t = (i - s0) / SR
        n = random.uniform(-1, 1)
        prev = prev + lowpass * (n - prev)
        out[i] += amp * prev * math.exp(-t / decay)


def temple_bell():
    """A brass ghanta: inharmonic partials with a slow beat, long ring."""
    out = buf(3.6)
    base = 523.0
    for ratio, amp, decay in [(0.5, 0.35, 1.6), (1.0, 1.0, 1.4), (1.19, 0.5, 1.1), (2.0, 0.55, 0.9),
                              (2.76, 0.4, 0.7), (4.07, 0.25, 0.45), (5.4, 0.18, 0.3), (8.9, 0.08, 0.15)]:
        add_partial(out, 0, base * ratio, amp, decay, attack=0.002)
        add_partial(out, 0, base * ratio * 1.003, amp * 0.5, decay, attack=0.002)
    add_noise(out, 0, 0.03, 0.6, 0.008, lowpass=0.9)
    return out


def wooden_bead():
    """A rudraksha bead clicking against the next one."""
    out = buf(0.12)
    add_partial(out, 0, 1850, 0.8, 0.018, attack=0.0008)
    add_partial(out, 0, 3150, 0.45, 0.010, attack=0.0008)
    add_partial(out, 0, 620, 0.35, 0.025, attack=0.001)
    add_noise(out, 0, 0.015, 0.5, 0.004, lowpass=0.7)
    return out


def card_flip():
    """A playing card snapped over: airy swish then a soft paper tap."""
    out = buf(0.28)
    s0 = 0
    prev = 0.0
    for i in range(int(0.16 * SR)):
        t = i / SR
        env = math.sin(math.pi * t / 0.16) ** 2
        prev += 0.25 * (random.uniform(-1, 1) - prev)
        out[s0 + i] += 0.6 * env * prev
    add_noise(out, 0.15, 0.04, 0.9, 0.010, lowpass=0.6)
    add_partial(out, 0.15, 180, 0.4, 0.02, attack=0.001)
    return out


def riffle_shuffle():
    """Two halves riffled together: a quickening run of card clicks, then the bridge."""
    out = buf(1.0)
    t = 0.02
    gap = 0.045
    while t < 0.7:
        add_noise(out, t, 0.012, random.uniform(0.6, 1.0), 0.003, lowpass=0.75)
        add_partial(out, t, random.uniform(2200, 2800), 0.12, 0.006, attack=0.0005)
        t += gap
        gap = max(0.012, gap * 0.9)
    add_noise(out, 0.72, 0.25, 0.5, 0.08, lowpass=0.2)
    return out


def crystal_chime():
    """A small crystal bowl: bright bell partials with shimmer, for a revealed card."""
    out = buf(2.2)
    for k, (f, a, d) in enumerate([(1568, 1.0, 0.9), (2349, 0.6, 0.7), (3136, 0.45, 0.55),
                                    (4699, 0.25, 0.35), (6272, 0.12, 0.2)]):
        add_partial(out, 0.0, f, a, d, attack=0.003, detune=0.6)
        add_partial(out, 0.09, f * 1.335, a * 0.5, d * 0.8, attack=0.003, detune=0.6)
    return out


SOUNDS = {
    'bell': temple_bell,
    'bead': wooden_bead,
    'flip': card_flip,
    'shuffle': riffle_shuffle,
    'chime': crystal_chime,
}

if __name__ == '__main__':
    out_dir = sys.argv[1]
    for name in sys.argv[2:]:
        write(f'{out_dir}/{name}.wav', SOUNDS[name]())
        print('wrote', name)
