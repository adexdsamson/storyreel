import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayout} from '../lib/layout';
import {sb, sceneStarts, VOICE_LEAD} from '../storyboard';

// Burned-in captions from the phrase timings voice.mjs wrote into storyboard.json.
export const Captions: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const L = useLayout();
	const t = frame / fps;
	const starts = sceneStarts();
	let text: string | null = null;
	sb.scenes.forEach((s, i) =>
		(s.captions ?? []).forEach((c) => {
			const a = starts[i] + VOICE_LEAD + c.start;
			const b = starts[i] + VOICE_LEAD + c.end;
			if (t >= a && t < b + 0.1) text = c.text;
		}),
	);
	if (!text) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: '8%',
				right: '8%',
				bottom: L.portrait ? L.height * 0.25 : L.height * 0.07,
				textAlign: 'center',
			}}
		>
			<span
				style={{
					display: 'inline',
					fontFamily: '"Segoe UI", system-ui, sans-serif',
					fontWeight: 600,
					fontSize: 34 * L.u,
					lineHeight: 1.45,
					color: '#fff',
					background: 'rgba(0,0,0,0.55)',
					padding: `${4 * L.u}px ${12 * L.u}px`,
					borderRadius: 8 * L.u,
					boxDecorationBreak: 'clone',
					WebkitBoxDecorationBreak: 'clone',
				}}
			>
				{text}
			</span>
		</div>
	);
};
