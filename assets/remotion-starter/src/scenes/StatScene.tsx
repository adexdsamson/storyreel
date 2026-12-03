import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Headline} from '../components/Headline';
import {easeOut, enter, prog} from '../lib/ease';
import {useLayout} from '../lib/layout';
import {font, sb} from '../storyboard';
import type {SceneProps} from './SceneShell';

// A real number counting up. Industry figures need props.source (shown on screen).
export const StatScene: React.FC<SceneProps> = ({scene, t}) => {
	const L = useLayout();
	const p = scene.props ?? {};
	const value = Number(p.value ?? 0);
	const decimals = Number(p.decimals ?? 0);
	const k = easeOut(prog(t, 0.25, 0.25 + (p.countFor ?? 1.3)));
	const shown = (value * k).toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: L.margin}}>
			<div style={{...enter(t, 0.1, 0.5, 30 * L.u), fontFamily: font('head'), fontWeight: 800, fontSize: 220 * L.u, lineHeight: 1, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: sb.brand.accent}}>
				{p.prefix ?? ''}
				{shown}
				{p.suffix ?? ''}
			</div>
			{p.label ? (
				<div style={{...enter(t, 0.55, 0.5, 20 * L.u), marginTop: 24 * L.u, fontFamily: font('head'), fontWeight: 600, fontSize: 44 * L.u, color: sb.brand.fg}}>{p.label}</div>
			) : null}
			{scene.text?.length ? (
				<div style={{marginTop: 28 * L.u}}>
					<Headline lines={scene.text} highlight={scene.highlight} t={t} at={0.8} size={48} weight={700} />
				</div>
			) : null}
			{p.source ? (
				<div style={{...enter(t, 0.9, 0.5, 0), position: 'absolute', bottom: L.safeBottom + 30 * L.u, fontFamily: font('head'), fontSize: 20 * L.u, color: sb.brand.muted ?? 'rgba(255,255,255,0.55)'}}>
					Source: {p.source}
				</div>
			) : null}
		</AbsoluteFill>
	);
};
