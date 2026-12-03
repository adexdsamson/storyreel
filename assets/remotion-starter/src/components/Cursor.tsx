import React from 'react';
import {easeOut, keyframes, prog} from '../lib/ease';
import {sb} from '../storyboard';

// keys: [[t, x, y, click?], …] in the screen's own pixels, t in scene seconds.
// Every click should cause something visible within ~0.2 s (see references/style.md).
export const Cursor: React.FC<{keys: number[][]; t: number}> = ({keys, t}) => {
	if (!keys.length) return null;
	const [x, y] = keyframes(
		keys.map((k) => [k[0], k[1], k[2]]),
		t,
	);
	const visible = easeOut(prog(t, keys[0][0] - 0.3, keys[0][0])) * (1 - easeOut(prog(t, keys[keys.length - 1][0] + 0.8, keys[keys.length - 1][0] + 1.1)));
	const click = keys.find((k) => k[3] && t >= k[0] && t < k[0] + 0.45);
	const cp = click ? prog(t, click[0], click[0] + 0.45) : 0;
	const press = click ? 1 - 0.12 * Math.sin(Math.PI * Math.min(1, cp * 2.5)) : 1;
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: visible, pointerEvents: 'none', zIndex: 50}}>
			{click ? (
				<div
					style={{
						position: 'absolute',
						left: -28 * (0.4 + cp),
						top: -28 * (0.4 + cp),
						width: 56 * (0.4 + cp),
						height: 56 * (0.4 + cp),
						borderRadius: '50%',
						border: `3px solid ${sb.brand.accent}`,
						opacity: 1 - cp,
					}}
				/>
			) : null}
			<svg width={34} height={34} viewBox="0 0 24 24" style={{transform: `scale(${press})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.35))'}}>
				<path d="M3 2l7.5 19 2.3-7.2L20 11.5z" fill="#111" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
			</svg>
		</div>
	);
};
