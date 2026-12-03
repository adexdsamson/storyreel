// Three curves cover almost everything (see references/style.md).
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3); // entries
export const easeInOut = (x: number) => {
	const v = clamp01(x);
	return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
}; // camera moves, wipes
export const sineInOut = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x)); // dissolves

// Progress of t through [a, b], 0..1.
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(1e-6, b - a));

// Entry: opacity finishes quickly, position takes ~3x longer, so elements "arrive".
export const enter = (t: number, at: number, dur = 0.5, rise = 24) => {
	const o = easeOut(prog(t, at, at + dur * 0.4));
	const p = easeOut(prog(t, at, at + dur * 1.2));
	return {opacity: o, transform: `translateY(${(1 - p) * rise}px)`};
};

// Compressed stagger: later items don't arrive too late.
export const stagger = (i: number, step = 0.08) => step * Math.pow(i, 0.8);

// Interpolate through keyframes [[t, ...values]] with easeInOut between them.
export const keyframes = (keys: number[][], t: number): number[] => {
	if (!keys.length) return [];
	if (t <= keys[0][0]) return keys[0].slice(1);
	for (let i = 1; i < keys.length; i++) {
		const [ta, ...a] = keys[i - 1];
		const [tb, ...b] = keys[i];
		if (t <= tb) {
			const k = easeInOut(prog(t, ta, tb));
			return a.map((v, j) => v + (b[j] - v) * k);
		}
	}
	return keys[keys.length - 1].slice(1);
};
