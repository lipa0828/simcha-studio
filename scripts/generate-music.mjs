// Original instrumental tracks for Simcha Studio status videos.
// These motifs were written for this project. They are not transcriptions
// of existing songs. Output is CC0 — see public/music/LICENSE.md.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const SECONDS = 20;
const N = SR * SECONDS;
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(name) {
  const match = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!match) throw new Error(`Bad note ${name}`);
  let value = NOTE[match[1]];
  if (match[2] === "#") value += 1;
  if (match[2] === "b") value -= 1;
  return (Number(match[3]) + 1) * 12 + value;
}

function hz(name) {
  return 440 * 2 ** ((midi(name) - 69) / 12);
}

function adsr(t, dur, a, d, s, r) {
  if (t < 0 || t >= dur) return 0;
  const rel = Math.max(a + d, dur - r);
  if (t < a) return t / Math.max(0.001, a);
  if (t < a + d) return 1 - (1 - s) * ((t - a) / Math.max(0.001, d));
  if (t < rel) return s;
  return s * Math.max(0, (dur - t) / Math.max(0.001, dur - rel));
}

function voice(event, t) {
  const { kind, freq, dur, vel } = event;
  if (kind === "kick") {
    if (t < 0 || t > 0.26) return 0;
    const f0 = 148;
    const f1 = 48;
    const k = 20;
    const phase = 2 * Math.PI * (f1 * t + ((f0 - f1) * (1 - Math.exp(-k * t))) / k);
    const click = t < 0.003 ? (1 - t / 0.003) * 0.22 : 0;
    return (Math.sin(phase) * Math.exp(-6 * t) + click) * vel;
  }
  if (kind === "tick") {
    if (t < 0 || t > 0.045) return 0;
    return Math.sin(2 * Math.PI * 1500 * t) * Math.exp(-52 * t) * vel;
  }
  const phase = 2 * Math.PI * freq * t;
  if (kind === "pluck") {
    const attack = t < 0.008 ? t / 0.008 : 1;
    const end = t > dur - 0.03 ? Math.max(0, (dur - t) / 0.03) : 1;
    const body = Math.sin(phase) + 0.22 * Math.sin(phase * 2) * Math.exp(-1.6 * t) + 0.06 * Math.sin(phase * 3) * Math.exp(-3 * t);
    return body * Math.exp(-2.7 * t) * attack * end * vel;
  }
  if (kind === "sing") {
    const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 4.4 * t) * Math.min(1, t / 0.4);
    const sung = 2 * Math.PI * freq * vib * t;
    const env = adsr(t, dur, 0.07, 0.12, 0.82, Math.min(0.22, dur * 0.28));
    const wave = Math.sin(sung) + 0.2 * Math.sin(sung * 2) + 0.06 * Math.sin(sung * 3) + 0.025 * Math.sin(sung * 4);
    return wave * env * vel;
  }
  if (kind === "pad") {
    const env = adsr(t, dur, 0.45, 0.35, 0.7, Math.min(0.7, dur * 0.3));
    const wave = 0.62 * Math.sin(phase) + 0.38 * Math.sin(phase * 1.004) + 0.05 * Math.sin(phase * 2);
    return wave * env * vel;
  }
  const env = adsr(t, dur, 0.02, 0.09, 0.62, 0.1);
  return (Math.sin(phase) + 0.14 * Math.sin(phase * 2)) * env * vel;
}

function render(events) {
  const dry = new Float32Array(N);
  for (const event of events) {
    const start = Math.max(0, Math.floor(event.t * SR));
    const end = Math.min(N, Math.ceil((event.t + event.dur) * SR));
    for (let i = start; i < end; i += 1) dry[i] += voice(event, i / SR - event.t);
  }
  const taps = [
    [0.031, 0.3],
    [0.053, 0.22],
    [0.079, 0.16],
    [0.113, 0.1],
  ];
  const wet = new Float32Array(N);
  for (const [delay, gain] of taps) {
    const offset = Math.floor(delay * SR);
    for (let i = offset; i < N; i += 1) wet[i] += dry[i - offset] * gain;
  }
  const samples = new Float32Array(N);
  const fadeIn = 0.06;
  const fadeOut = 1.6;
  let peak = 0;
  for (let i = 0; i < N; i += 1) {
    const t = i / SR;
    let edge = 1;
    if (t < fadeIn) edge = t / fadeIn;
    if (t > SECONDS - fadeOut) edge *= Math.max(0, (SECONDS - t) / fadeOut);
    const mixed = Math.tanh((dry[i] * 0.9 + wet[i] * 0.42) * 1.2) * edge;
    samples[i] = mixed;
    peak = Math.max(peak, Math.abs(mixed));
  }
  const gain = peak > 0.0001 ? 0.89 / peak : 1;
  let sum = 0;
  for (let i = 0; i < N; i += 1) {
    samples[i] *= gain;
    sum += samples[i] * samples[i];
  }
  const rms = Math.sqrt(sum / N);
  return { samples, peak: 0.89, rms };
}

function writeWav(file, samples) {
  const dataBytes = samples.length * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const value = (clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff) | 0;
    buf.writeInt16LE(value, 44 + i * 4);
    buf.writeInt16LE(value, 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

function addNote(events, bpm, beat, beats, name, vel, kind) {
  if (!name) return;
  const t = (beat * 60) / bpm;
  const durBeats = kind === "pluck" || kind === "bass" ? beats * 0.95 : beats;
  events.push({ t, dur: Math.max(0.05, (durBeats * 60) / bpm), freq: name === "kick" || name === "tick" ? 0 : hz(name), vel, kind });
}

function addScore(events, bpm, start, score, velScale, kind) {
  let beat = start;
  for (const [name, beats, vel = 1] of score) {
    addNote(events, bpm, beat, beats, name, vel * velScale, kind);
    beat += beats;
  }
  return beat;
}

function addHit(events, bpm, beat, kind, vel) {
  events.push({ t: (beat * 60) / bpm, dur: kind === "kick" ? 0.28 : 0.05, freq: 0, vel, kind });
}

function simcha() {
  const bpm = 96;
  const events = [];
  const chords = [
    ["D3", "A3", "D4", "F#4"],
    ["A2", "E3", "A3", "C#4"],
    ["B2", "F#3", "B3", "D4"],
    ["G2", "D3", "G3", "B3"],
    ["D3", "A3", "D4", "F#4"],
    ["G2", "D3", "G3", "B3"],
    ["A2", "E3", "G#3", "C#4"],
    ["D3", "A3", "D4", "F#4"],
  ];
  chords.forEach((notes, bar) => {
    for (const note of notes) addNote(events, bpm, bar * 4, 4.15, note, 0.1, "pad");
    addNote(events, bpm, bar * 4, 1.5, notes[0], 0.32, "bass");
    addNote(events, bpm, bar * 4 + 2, 1.4, notes[0], 0.26, "bass");
    addHit(events, bpm, bar * 4, "kick", 0.42);
    addHit(events, bpm, bar * 4 + 2, "kick", 0.32);
    addHit(events, bpm, bar * 4 + 1, "tick", 0.14);
    addHit(events, bpm, bar * 4 + 3, "tick", 0.12);
  });
  const end = addScore(events, bpm, 0, [
    ["D5", 1, 0.72], ["F#5", 0.5, 0.58], ["A5", 1, 0.76], ["G5", 0.5, 0.52], ["F#5", 1, 0.6],
    ["E5", 0.5, 0.5], ["D5", 1, 0.66], ["A4", 0.5, 0.48], ["D5", 1, 0.62], ["F#5", 1, 0.58],
    ["E5", 0.5, 0.5], ["F#5", 0.5, 0.52], ["G5", 1, 0.64], ["A5", 1, 0.7], ["F#5", 1, 0.5],
    ["E5", 0.5, 0.48], ["D5", 1, 0.66], ["A4", 0.5, 0.45], ["D5", 2, 0.74],
    ["A5", 0.75, 0.66], ["G5", 0.5, 0.5], ["F#5", 0.75, 0.55], ["E5", 1, 0.58], ["F#5", 1, 0.6],
    ["G5", 0.5, 0.5], ["A5", 1, 0.68], ["D6", 0.5, 0.46], ["A5", 1, 0.6], ["G5", 1, 0.52],
    ["F#5", 0.5, 0.5], ["E5", 0.5, 0.48], ["F#5", 1, 0.58], ["D5", 1,5, 0.7], ["A4", 0.5, 0.4], ["D5", 2, 0.76],
  ], 0.55, "pluck");
  if (end > 32.2) throw new Error(`Simcha melody is ${end} beats`);
  return events;
}

function niggun() {
  const bpm = 56;
  const events = [];
  addNote(events, bpm, 0, 19.2, "A2", 0.2, "pad");
  addNote(events, bpm, 0, 19.2, "E3", 0.12, "pad");
  addNote(events, bpm, 2, 16, "A3", 0.07, "pad");
  addNote(events, bpm, 8, 8, "D4", 0.045, "pad");
  const end = addScore(events, bpm, 0.4, [
    ["A4", 1.8, 0.62], ["C5", 1, 0.42], ["D5", 1.6, 0.66], ["E5", 1.3, 0.5], ["D5", 1.2, 0.48],
    ["C5", 0.9, 0.4], ["A4", 1.8, 0.58],
    [null, 0.4],
    ["E5", 1.5, 0.5], ["D5", 0.9, 0.4], ["C5", 1.1, 0.44], ["B4", 1.1, 0.4], ["A4", 2, 0.62],
  ], 0.5, "sing");
  if ((end * 60) / bpm > SECONDS) throw new Error(`Niggun runs past the file (${end} beats)`);
  return events;
}

function hora() {
  const bpm = 118;
  const events = [];
  const bars = [
    { root: "G2", fifth: "D3", chord: ["G3", "B3", "D4"], melody: [["G4", 0.5, 0.7], ["B4", 0.5, 0.55], ["D5", 0.5, 0.72], ["B4", 0.5, 0.5], ["G4", 0.5, 0.6], ["A4", 0.5, 0.48], ["B4", 1, 0.66]] },
    { root: "G2", fifth: "D3", chord: ["G3", "B3", "D4"], melody: [["D5", 0.5, 0.68], ["B4", 0.5, 0.5], ["G4", 0.5, 0.55], ["A4", 0.5, 0.48], ["B4", 0.5, 0.6], ["D5", 0.5, 0.62], ["B4", 1, 0.58]] },
    { root: "C3", fifth: "G3", chord: ["C3", "E3", "G3", "C4"], melody: [["C5", 0.5, 0.66], ["E5", 0.5, 0.58], ["D5", 0.5, 0.52], ["C5", 0.5, 0.55], ["B4", 0.5, 0.48], ["C5", 0.5, 0.55], ["E5", 1, 0.64]] },
    { root: "D3", fifth: "A3", chord: ["D3", "F#3", "A3", "D4"], melody: [["D5", 0.5, 0.64], ["A4", 0.5, 0.48], ["B4", 0.5, 0.52], ["C5", 0.5, 0.5], ["A4", 0.5, 0.46], ["B4", 0.5, 0.5], ["G4", 1, 0.6]] },
    { root: "G2", fifth: "D3", chord: ["G3", "B3", "D4"], melody: [["B4", 0.5, 0.62], ["D5", 0.5, 0.66], ["G5", 0.5, 0.6], ["D5", 0.5, 0.5], ["B4", 0.5, 0.55], ["C5", 0.5, 0.48], ["D5", 1, 0.64]] },
    { root: "E2", fifth: "B2", chord: ["E3", "G3", "B3"], melody: [["E5", 0.5, 0.64], ["D5", 0.5, 0.5], ["B4", 0.5, 0.52], ["G4", 0.5, 0.5], ["A4", 0.5, 0.46], ["B4", 0.5, 0.52], ["G4", 1, 0.58]] },
    { root: "C3", fifth: "G3", chord: ["C3", "E3", "G3", "C4"], melody: [["C5", 0.5, 0.6], ["B4", 0.5, 0.48], ["A4", 0.5, 0.5], ["G4", 0.5, 0.52], ["A4", 0.5, 0.46], ["B4", 0.5, 0.5], ["C5", 1, 0.62]] },
    { root: "D3", fifth: "A3", chord: ["D3", "F#3", "A3"], melody: [["A4", 0.5, 0.58], ["B4", 0.5, 0.5], ["A4", 0.5, 0.48], ["G4", 0.5, 0.5], ["F#4", 0.5, 0.46], ["G4", 1.5, 0.66]] },
    { root: "G2", fifth: "D3", chord: ["G3", "B3", "D4", "G4"], melody: [["D5", 1, 0.7], ["B4", 1, 0.55], ["G4", 2, 0.74]] },
  ];
  bars.forEach((bar, index) => {
    const beat = index * 4;
    for (const note of bar.chord) addNote(events, bpm, beat, 4.05, note, 0.075, "pad");
    addNote(events, bpm, beat, 0.42, bar.root, 0.4, "bass");
    addNote(events, bpm, beat + 1.5, 0.32, bar.fifth, 0.26, "bass");
    addNote(events, bpm, beat + 2, 0.4, bar.root, 0.34, "bass");
    addNote(events, bpm, beat + 3, 0.28, bar.fifth, 0.2, "bass");
    addHit(events, bpm, beat, "kick", 0.4);
    addHit(events, bpm, beat + 2, "kick", 0.28);
    addHit(events, bpm, beat + 1, "tick", 0.2);
    addHit(events, bpm, beat + 3, "tick", 0.16);
    const end = addScore(events, bpm, beat, bar.melody, 0.5, "pluck");
    const beats = end - beat;
    if (beats > 4.05) throw new Error(`Hora bar ${index} is ${beats} beats`);
  });
  return events;
}

function elegant() {
  const bpm = 66;
  const events = [];
  const chords = [
    ["D3", "A3", "D4", "F4"],
    ["Bb2", "F3", "Bb3", "D4"],
    ["A2", "E3", "A3", "C4"],
    ["D3", "A3", "D4", "F4"],
  ];
  chords.forEach((notes, bar) => {
    for (const note of notes) addNote(events, bpm, bar * 4, 4.3, note, 0.12, "pad");
    addNote(events, bpm, bar * 4, 3.6, notes[0], 0.16, "bass");
  });
  const end = addScore(events, bpm, 0.3, [
    ["D5", 2.2, 0.42], ["A4", 1.4, 0.32], ["F4", 1.3, 0.3],
    ["G4", 2, 0.38], ["A4", 1.6, 0.32], ["D5", 2.4, 0.4],
    ["C5", 1.6, 0.34], ["A4", 1.2, 0.3], ["F4", 2, 0.36], ["D5", 2.6, 0.42],
  ], 0.4, "sing");
  if ((end * 60) / bpm > SECONDS) throw new Error(`Elegant runs past the file (${end} beats)`);
  return events;
}

function encode(name, events) {
  const outDir = path.join(process.cwd(), "public", "music");
  fs.mkdirSync(outDir, { recursive: true });
  const { samples, rms } = render(events);
  if (rms < 0.04 || rms > 0.35) {
    throw new Error(`${name} RMS ${rms.toFixed(3)} is outside the expected range`);
  }
  const wav = path.join(outDir, `${name}.wav`);
  const m4a = path.join(outDir, `${name}.m4a`);
  writeWav(wav, samples);
  const result = spawnSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2", m4a], { stdio: "inherit" });
  fs.rmSync(wav, { force: true });
  if (result.status !== 0) process.exit(result.status || 1);
  console.log(`${name}: rms ${rms.toFixed(3)} -> ${m4a}`);
}

encode("simcha", simcha());
encode("niggun", niggun());
encode("hora", hora());
encode("elegant", elegant());
