import {continueRender, delayRender, staticFile} from 'remotion';
import {sb} from './storyboard';

// Load brand fonts from public/fonts before any frame renders, so no frame uses a fallback.
// List them in storyboard.json: brand.fontFiles = [{family, src: "fonts/Inter-ExtraBold.woff2", weight: "800"}]
let started = false;

export const loadFonts = () => {
	if (started || typeof document === 'undefined') return;
	started = true;
	const files = sb.brand.fontFiles ?? [];
	if (!files.length) return;
	const handle = delayRender('Loading brand fonts');
	Promise.all(
		files.map(async (f) => {
			const face = new FontFace(f.family, `url(${staticFile(f.src)})`, {
				weight: f.weight ?? '400',
				style: f.style ?? 'normal',
			});
			await face.load();
			document.fonts.add(face);
		}),
	)
		.catch((err) => {
			// Fail loudly: a silent fallback font is worse than a failed render.
			throw new Error(`Font failed to load: ${err}`);
		})
		.finally(() => continueRender(handle));
};
