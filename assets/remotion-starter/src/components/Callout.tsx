import React from 'react';
import {easeInOut, easeOut, prog} from '../lib/ease';
import {font, sb} from '../storyboard';

export type CalloutSpec = {at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; side?: 'right' | 'left' | 'top' | 'bottom'};

// An ellipse drawn around a control plus a short accent label. Labels restate real data only.
export const Callout: React.FC<{spec: CalloutSpec; t: number}> = ({spec, t}) => {
	const {at, x, y, w, h, label, side = 'right'} = spec;
	const until = spec.until ?? at + 2.2;
	const draw = easeInOut(prog(t, at, at + 0.45));
	const fade = easeOut(prog(t, at + 0.25, at + 0.6)) * (1 - easeOut(prog(t, until - 0.25, until)));
	if (t < at || t > until) return null;
	const pad = 14;
	const rx = w / 2 + pad;
	const ry = h / 2 + pad;
	const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
	const lx = side === 'right' ? x + w + pad + 18 : side === 'left' ? x - pad - 18 : x + w / 2;
	const ly = side === 'top' ? y - pad - 18 : side === 'bottom' ? y + h + pad + 18 : y + h / 2;
	const tf = side === 'right' ? 'translate(0,-50%)' : side === 'left' ? 'translate(-100%,-50%)' : side === 'top' ? 'translate(-50%,-100%)' : 'translate(-50%,0)';
	return (
		<>
			<svg style={{position: 'absolute', left: x - pad - 4, top: y - pad - 4, overflow: 'visible', zIndex: 40}} width={w + 2 * pad + 8} height={h + 2 * pad + 8}>
				<ellipse cx={rx + 4} cy={ry + 4} rx={rx} ry={ry} fill="none" stroke={sb.brand.accent} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" opacity={(1 - easeOut(prog(t, until - 0.25, until)))} />
			</svg>
			{label ? (
				<div
					style={{
						position: 'absolute',
						left: lx,
						top: ly,
						transform: tf,
						opacity: fade,
						zIndex: 41,
						background: sb.brand.accent,
						color: '#111',
						fontFamily: font('head'),
						fontWeight: 700,
						fontSize: 22,
						padding: '6px 14px',
						borderRadius: 999,
						whiteSpace: 'nowrap',
						boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
					}}
				>
					{label}
				</div>
			) : null}
		</>
	);
};
