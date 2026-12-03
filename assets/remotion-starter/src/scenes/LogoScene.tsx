import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeOut, enter, prog} from '../lib/ease';
import {useLayout} from '../lib/layout';
import {font, sb} from '../storyboard';
import type {SceneProps} from './SceneShell';

// Logo lockup: logo (or name), tagline, CTA / URL. Holds: it's the last thing people read.
export const LogoScene: React.FC<SceneProps> = ({scene, t}) => {
	const L = useLayout();
	const p = scene.props ?? {};
	const s = 0.92 + 0.08 * easeOut(prog(t, 0.1, 0.9));
	const logoH = (p.logoHeight ?? 120) * L.u;
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 28 * L.u, padding: L.margin}}>
			<div style={{opacity: easeOut(prog(t, 0.1, 0.5)), transform: `scale(${s})`}}>
				{sb.brand.logo ? (
					<Img src={staticFile(sb.brand.logo)} style={{height: logoH}} />
				) : (
					<div style={{fontFamily: font('head'), fontWeight: 800, fontSize: 120 * L.u, letterSpacing: '-0.03em', color: sb.brand.fg}}>{p.name ?? sb.brand.name ?? sb.title}</div>
				)}
			</div>
			{p.tagline ? <div style={{...enter(t, 0.6, 0.5, 18 * L.u), fontFamily: font('head'), fontWeight: 600, fontSize: 44 * L.u, color: sb.brand.fg, maxWidth: L.width * 0.8, textWrap: 'balance'}}>{p.tagline}</div> : null}
			{p.cta ? (
				<div style={{...enter(t, 1.0, 0.5, 14 * L.u), fontFamily: font('head'), fontWeight: 700, fontSize: 30 * L.u, color: sb.brand.accent, border: `${2 * L.u}px solid ${sb.brand.accent}`, borderRadius: 999, padding: `${10 * L.u}px ${30 * L.u}px`}}>
					{p.cta}
				</div>
			) : null}
			{p.url ? <div style={{...enter(t, 1.2, 0.5, 10 * L.u), fontFamily: font('head'), fontSize: 26 * L.u, color: sb.brand.muted ?? 'rgba(255,255,255,0.7)'}}>{p.url}</div> : null}
		</AbsoluteFill>
	);
};
