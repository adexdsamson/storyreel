import {useVideoConfig} from 'remotion';

// One layout for every format. `u` is one "design pixel": 1 at 1920x1080 and 1080x1080,
// slightly larger in portrait so type stays readable on phones.
export const useLayout = () => {
	const {width, height} = useVideoConfig();
	const portrait = height > width * 1.05;
	const square = !portrait && width < height * 1.2;
	const u = portrait ? (width / 1080) * 1.08 : Math.min(width / 1920, height / 1080) * (square ? 1.25 : 1);
	const margin = Math.round(Math.min(width, height) * 0.035) + 8; // 3.5% safe margin
	return {
		width,
		height,
		portrait,
		square,
		u,
		margin,
		headline: 68 * u,
		// Vertical: keep statements in y 250..1540 and clear of the lower-right platform buttons.
		safeTop: portrait ? height * 0.13 : margin,
		safeBottom: portrait ? height * 0.2 : margin,
	};
};
