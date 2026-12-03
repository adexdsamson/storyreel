// The approved storyboard drives the film. It lives one folder up: video/<slug>/storyboard.json
import raw from '../../storyboard.json';

export type Sfx = {at: number; src: string; volume?: number};
export type CaptionPhrase = {text: string; start: number; end: number}; // seconds from scene start
export type SceneType = 'title' | 'ui' | 'stat' | 'quote' | 'logo' | 'custom';

export type Scene = {
	id: string;
	beat?: string;
	duration: number; // seconds
	plannedDuration?: number;
	type: SceneType;
	text?: string[];
	highlight?: string[];
	voice?: string | null;
	say?: string | null;
	voiceDuration?: number; // set by scripts/voice.mjs
	captions?: CaptionPhrase[]; // set by scripts/voice.mjs
	picture?: string;
	motion?: string;
	sfx?: Sfx[];
	region?: number[] | null;
	assumed?: string[];
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	props?: Record<string, any>;
};

export type FontFile = {family: string; src: string; weight?: string; style?: string};

export type Brand = {
	bg: string;
	bg2?: string;
	fg: string;
	muted?: string;
	accent: string;
	font?: string;
	uiFont?: string;
	logo?: string;
	name?: string;
	fontFiles?: FontFile[];
};

export type Storyboard = {
	version?: number;
	title: string;
	slug?: string;
	template?: string;
	message?: string;
	narrated?: boolean;
	captions?: boolean; // burn captions in (narrated films)
	targetDuration?: number;
	fps: number;
	formats: Record<string, [number, number]>;
	brand: Brand;
	look?: {name?: string; avoid?: string[]; film?: {grain?: number; vignette?: number; leak?: number; warmth?: number; contrast?: number; saturate?: number}} | null;
	disclaimer?: string | null;
	music?: {src: string; volume?: number; startAt?: number; credit?: string} | null;
	voice?: {engine?: string; voice?: string; speed?: number} | null;
	scenes: Scene[];
};

export const sb = raw as unknown as Storyboard;

export const VOICE_LEAD = 0.45; // picture appears before the words

export const toFrames = (seconds: number, fps = sb.fps) => Math.round(seconds * fps);

// Scene start times in seconds, in storyboard order.
export const sceneStarts = (): number[] => {
	const out: number[] = [];
	let t = 0;
	for (const s of sb.scenes) {
		out.push(t);
		t += s.duration;
	}
	return out;
};

export const totalSeconds = () => sb.scenes.reduce((a, s) => a + s.duration, 0);
export const totalFrames = () => sb.scenes.reduce((a, s) => a + toFrames(s.duration), 0);

export const font = (kind: 'head' | 'ui' = 'head') =>
	`${(kind === 'ui' ? sb.brand.uiFont : sb.brand.font) ?? 'Inter'}, "Segoe UI", system-ui, -apple-system, sans-serif`;
