import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {sb} from '../storyboard';

// The "filmed" layer: grade + grain + vignette + light leak, from storyboard.json look.film.
// Off unless look.film is set. Values per named look are in references/looks.md.
//   grain     0–0.15   opacity of animated film grain (0.03–0.06 subtle, 0.08+ visible, 0.12 risograph)
//   vignette  0–0.6    darkening toward the corners
//   leak      0–0.4    warm light leak drifting slowly across the frame
//   warmth    0–0.1    warm grade (sepia amount)
//   contrast  ~0.9–1.15, saturate ~0.8–1.1
// Grain re-seeds every frame (deterministic per frame, so renders are repeatable).
// Cost: grain is rendered at half resolution and scaled up, which looks more like film
// and halves the work, but it still adds render time; check with a few stills first.

export type Film = {grain?: number; vignette?: number; leak?: number; warmth?: number; contrast?: number; saturate?: number};

export const film = (): Film | null => (sb.look?.film ? sb.look.film : null);

// Wraps the picture with the colour grade (CSS filter on the whole frame).
export const Graded: React.FC<{children: React.ReactNode}> = ({children}) => {
	const f = film();
	if (!f) return <>{children}</>;
	const parts = [
		f.contrast && f.contrast !== 1 ? `contrast(${f.contrast})` : '',
		f.saturate && f.saturate !== 1 ? `saturate(${f.saturate})` : '',
		f.warmth ? `sepia(${f.warmth})` : '',
	].filter(Boolean);
	return <AbsoluteFill style={{filter: parts.length ? parts.join(' ') : undefined}}>{children}</AbsoluteFill>;
};

// Overlays drawn above the picture (below captions and the disclaimer, so those stay crisp).
export const FilmOverlay: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height, fps} = useVideoConfig();
	const f = film();
	if (!f) return null;
	const t = frame / fps;
	const gw = Math.round(width / 2);
	const gh = Math.round(height / 2);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{f.leak ? (
				<AbsoluteFill
					style={{
						mixBlendMode: 'screen',
						opacity: f.leak,
						background: `radial-gradient(ellipse 45% 60% at ${12 + 10 * Math.sin(t / 3.1)}% ${30 + 8 * Math.cos(t / 4.3)}%, rgba(255,150,70,0.55), rgba(255,90,40,0) 70%),
							radial-gradient(ellipse 35% 45% at ${88 - 6 * Math.sin(t / 5.2)}% ${78 + 5 * Math.sin(t / 3.7)}%, rgba(255,200,120,0.35), rgba(255,200,120,0) 70%)`,
					}}
				/>
			) : null}
			{f.vignette ? (
				<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,${f.vignette}) 100%)`}} />
			) : null}
			{f.grain ? (
				<svg width={width} height={height} viewBox={`0 0 ${gw} ${gh}`} preserveAspectRatio="none" style={{position: 'absolute', inset: 0, opacity: f.grain}}>
					<filter id={`grain-${frame}`} x="0" y="0" width="100%" height="100%">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 997} stitchTiles="stitch" />
						<feColorMatrix type="saturate" values="0" />
						{/* Push the noise toward black and white specks. Normal blending (not overlay), because
						    overlay leaves near-black backgrounds untouched and dark looks are the most common. */}
						<feComponentTransfer>
							<feFuncR type="linear" slope="2.4" intercept="-0.7" />
							<feFuncG type="linear" slope="2.4" intercept="-0.7" />
							<feFuncB type="linear" slope="2.4" intercept="-0.7" />
						</feComponentTransfer>
					</filter>
					<rect width={gw} height={gh} filter={`url(#grain-${frame})`} fill="#808080" />
				</svg>
			) : null}
		</AbsoluteFill>
	);
};
