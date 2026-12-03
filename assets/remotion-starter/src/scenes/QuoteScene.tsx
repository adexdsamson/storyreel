import React from 'react';
import {AbsoluteFill} from 'remotion';
import {enter} from '../lib/ease';
import {useLayout} from '../lib/layout';
import {font, sb} from '../storyboard';
import type {SceneProps} from './SceneShell';

// Only real quotes the user has permission to use.
export const QuoteScene: React.FC<SceneProps> = ({scene, t}) => {
	const L = useLayout();
	const p = scene.props ?? {};
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: `${L.safeTop}px ${L.margin + 120 * L.u}px ${L.safeBottom}px`, textAlign: 'center'}}>
			<div style={{...enter(t, 0.1, 0.6, 24 * L.u), fontFamily: font('head'), fontWeight: 600, fontSize: 56 * L.u, lineHeight: 1.25, color: sb.brand.fg, textWrap: 'balance'}}>
				“{p.quote ?? ''}”
			</div>
			<div style={{...enter(t, 0.7, 0.5, 16 * L.u), marginTop: 32 * L.u, fontFamily: font('head'), fontSize: 28 * L.u, color: sb.brand.muted ?? 'rgba(255,255,255,0.65)'}}>
				<b style={{color: sb.brand.accent}}>{p.by ?? ''}</b>
				{p.role ? `, ${p.role}` : ''}
			</div>
		</AbsoluteFill>
	);
};
