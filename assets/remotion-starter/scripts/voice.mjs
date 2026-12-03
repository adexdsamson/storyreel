// Narration with Kokoro (kokoro-js, Apache-2.0 weights, CPU, no Python). Voice-first timing:
// generates each scene's line, then stretches scenes to fit and writes phrase captions.
//
//   npm install kokoro-js              (once; first run downloads the ~90 MB model)
//   node scripts/voice.mjs             all narrated scenes
//   node scripts/voice.mjs hook demo   only these scenes
//   node scripts/voice.mjs --audition "A line to test" af_heart,am_fenrir,bf_emma
//   node scripts/voice.mjs --measure-only   use your own recordings in public/voice/<id>.wav
//
// Per scene in ../storyboard.json it reads `voice` (written; captions) and `say` (spoken, optional),
// or `phrases`: [{text, say?, pause?, speed?}] for directed pauses. It writes public/voice/<id>.wav and
// updates the scene: duration (only ever grows), plannedDuration, voiceDuration, captions. Also ../out/<slug>.srt.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const LEAD = 0.45; // picture before words
const TAIL = 0.55; // breath after the line
const GAP = 0.28; // default pause between phrases

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sbPath = path.resolve(root, '..', 'storyboard.json');
const voiceDir = path.join(root, 'public', 'voice');
const cacheDir = path.join(root, '.voice-cache');
fs.mkdirSync(voiceDir, {recursive: true});
fs.mkdirSync(cacheDir, {recursive: true});

const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
const cfg = {voice: 'af_heart', speed: 0.95, ...(sb.voice ?? {})};
const args = process.argv.slice(2);

// ---------- WAV helpers (mono 16-bit PCM) ----------
const writeWav = (file, samples, rate) => {
	const buf = Buffer.alloc(44 + samples.length * 2);
	buf.write('RIFF', 0);
	buf.writeUInt32LE(36 + samples.length * 2, 4);
	buf.write('WAVEfmt ', 8);
	buf.writeUInt32LE(16, 16);
	buf.writeUInt16LE(1, 20);
	buf.writeUInt16LE(1, 22);
	buf.writeUInt32LE(rate, 24);
	buf.writeUInt32LE(rate * 2, 28);
	buf.writeUInt16LE(2, 32);
	buf.writeUInt16LE(16, 34);
	buf.write('data', 36);
	buf.writeUInt32LE(samples.length * 2, 40);
	for (let i = 0; i < samples.length; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
	fs.writeFileSync(file, buf);
};
const readWav = (file) => {
	const b = fs.readFileSync(file);
	let p = 12, rate = 24000, ch = 1, bits = 16, data = null;
	while (p < b.length - 8) {
		const id = b.toString('ascii', p, p + 4);
		const size = b.readUInt32LE(p + 4);
		if (id === 'fmt ') {
			ch = b.readUInt16LE(p + 10);
			rate = b.readUInt32LE(p + 12);
			bits = b.readUInt16LE(p + 22);
		} else if (id === 'data') data = b.subarray(p + 8, p + 8 + size);
		p += 8 + size + (size % 2);
	}
	if (!data) throw new Error(`no data chunk in ${file}`);
	const n = data.length / (bits / 8) / ch;
	const out = new Float32Array(n);
	if (bits === 16) for (let i = 0; i < n; i++) out[i] = data.readInt16LE(i * 2 * ch) / 32768;
	else if (bits === 32) for (let i = 0; i < n; i++) out[i] = data.readFloatLE(i * 4 * ch);
	return {samples: out, rate, seconds: n / rate};
};
// Trim leading/trailing near-silence so timings reflect speech.
const trim = (s, rate) => {
	const th = 0.01;
	let a = 0, b = s.length - 1;
	while (a < b && Math.abs(s[a]) < th) a++;
	while (b > a && Math.abs(s[b]) < th) b--;
	const pad = Math.round(rate * 0.03);
	return s.subarray(Math.max(0, a - pad), Math.min(s.length, b + pad));
};

// ---------- TTS ----------
let tts = null;
const getTTS = async () => {
	if (tts) return tts;
	let mod;
	try {
		mod = await import('kokoro-js');
	} catch {
		console.error('kokoro-js is not installed. Run: npm install kokoro-js');
		process.exit(2);
	}
	console.log('Loading Kokoro (first run downloads the model)…');
	tts = await mod.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {dtype: 'q8', device: 'cpu'});
	return tts;
};
const speak = async (text, voice, speed) => {
	const key = crypto.createHash('sha1').update(`${voice}|${speed}|${text}`).digest('hex').slice(0, 16);
	const cached = path.join(cacheDir, `${key}.wav`);
	if (fs.existsSync(cached)) return readWav(cached);
	const engine = await getTTS();
	const audio = await engine.generate(text, {voice, speed});
	const s = trim(audio.audio, audio.sampling_rate);
	writeWav(cached, s, audio.sampling_rate);
	fs.writeFileSync(cached.replace(/\.wav$/, '.txt'), `${voice} ${speed}\n${text}\n`);
	return {samples: s, rate: audio.sampling_rate, seconds: s.length / audio.sampling_rate};
};

// Split a line into phrases at sentence ends; pair written and spoken versions when they split alike.
const phrasesOf = (s) => {
	if (Array.isArray(s.phrases) && s.phrases.length) return s.phrases.map((p) => ({text: p.text, say: p.say ?? p.text, pause: p.pause ?? GAP, speed: p.speed}));
	const split = (x) => x.match(/[^.!?…]+[.!?…]+["”’)]*|[^.!?…]+$/g)?.map((y) => y.trim()).filter(Boolean) ?? [x];
	const w = split(s.voice);
	const sayParts = s.say ? split(s.say) : w;
	if (s.say && sayParts.length !== w.length) return [{text: s.voice, say: s.say, pause: 0}];
	return w.map((text, i) => ({text, say: sayParts[i], pause: i < w.length - 1 ? GAP : 0}));
};

// Even out loudness across scenes: speech RMS to ~0.11 (as in the mixes this skill came from), peaks capped.
// Raw Kokoro output is quiet (a test film measured -22.5 LUFS with no music).
const level = (x, target = 0.11) => {
	let sum = 0, n = 0, peak = 0;
	for (const v of x) {
		const a = Math.abs(v);
		if (a > peak) peak = a;
		if (a > 0.01) {
			sum += v * v;
			n++;
		}
	}
	if (!n) return x;
	const g = Math.min(target / Math.sqrt(sum / n), 0.97 / Math.max(peak, 1e-6));
	return x.map((v) => v * g);
};

const srtTime = (t) => {
	const ms = Math.round(t * 1000);
	const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
	const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
	const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
	return `${h}:${m}:${s},${String(ms % 1000).padStart(3, '0')}`;
};

// ---------- modes ----------
if (args[0] === '--audition') {
	const line = args[1] ?? 'This is how the narration will sound.';
	const voices = (args[2] ?? 'af_heart,am_fenrir,bf_emma').split(',');
	for (const v of voices) {
		const r = await speak(line, v, cfg.speed);
		const f = path.join(voiceDir, `audition-${v}.wav`);
		writeWav(f, r.samples, r.rate);
		console.log(`${v}: ${r.seconds.toFixed(2)}s → ${path.relative(process.cwd(), f)}`);
	}
	process.exit(0);
}

const measureOnly = args.includes('--measure-only');
const only = new Set(args.filter((a) => !a.startsWith('--')));
const report = [];

for (const s of sb.scenes) {
	if (!s.voice || (only.size && !only.has(s.id))) continue;
	const planned = s.plannedDuration ?? s.duration;
	let seconds, captions;
	if (measureOnly) {
		const f = path.join(voiceDir, `${s.id}.wav`);
		if (!fs.existsSync(f)) {
			console.warn(`${s.id}: no ${path.relative(process.cwd(), f)}, skipped`);
			continue;
		}
		seconds = readWav(f).seconds;
		captions = [{text: s.voice, start: 0, end: +seconds.toFixed(2)}];
	} else {
		const parts = phrasesOf(s);
		let rate = 24000, t = 0;
		const chunks = [];
		captions = [];
		for (const p of parts) {
			const r = await speak(p.say, cfg.voice, p.speed ?? s.voiceSpeed ?? cfg.speed);
			rate = r.rate;
			chunks.push(r.samples);
			captions.push({text: p.text, start: +t.toFixed(2), end: +(t + r.seconds).toFixed(2)});
			t += r.seconds;
			if (p.pause) {
				chunks.push(new Float32Array(Math.round(p.pause * rate)));
				t += p.pause;
			}
		}
		const all = new Float32Array(chunks.reduce((a, c) => a + c.length, 0));
		let o = 0;
		for (const c of chunks) {
			all.set(c, o);
			o += c.length;
		}
		writeWav(path.join(voiceDir, `${s.id}.wav`), level(all), rate);
		seconds = all.length / rate;
	}
	const need = Math.ceil((LEAD + seconds + TAIL) * 10) / 10;
	s.plannedDuration = planned;
	s.duration = Math.max(planned, need);
	s.voiceDuration = +seconds.toFixed(2);
	s.captions = captions;
	const words = s.voice.split(/\s+/).filter(Boolean).length;
	report.push({id: s.id, speech: s.voiceDuration, planned, duration: s.duration, wps: +(words / seconds).toFixed(2)});
}

fs.writeFileSync(sbPath, JSON.stringify(sb, null, '\t') + '\n');

// SRT over the whole film
let t0 = 0, n = 1, srt = '';
for (const s of sb.scenes) {
	for (const c of s.captions ?? []) srt += `${n++}\n${srtTime(t0 + LEAD + c.start)} --> ${srtTime(t0 + LEAD + c.end)}\n${c.text}\n\n`;
	t0 += s.duration;
}
const outDir = path.resolve(root, '..', 'out');
fs.mkdirSync(outDir, {recursive: true});
const srtPath = path.join(outDir, `${sb.slug ?? 'video'}.srt`);
fs.writeFileSync(srtPath, srt);

console.table(report);
console.log(`Total ${t0.toFixed(1)}s. Updated ${path.relative(process.cwd(), sbPath)}; captions → ${path.relative(process.cwd(), srtPath)}`);
console.log('Next: re-run check_storyboard.py, then regenerate storyboard.html if timings changed.');
