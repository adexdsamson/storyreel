import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Headline} from '../components/Headline';
import {useLayout} from '../lib/layout';
import type {SceneProps} from './SceneShell';

export const TitleScene: React.FC<SceneProps> = ({scene, t}) => {
	const L = useLayout();
	const p = scene.props ?? {};
	return (
		<AbsoluteFill
			style={{
				alignItems: p.align === 'left' ? 'flex-start' : 'center',
				justifyContent: 'center',
				padding: `${L.safeTop}px ${L.margin + 80 * L.u}px ${L.safeBottom}px`,
			}}
		>
			<Headline lines={scene.text ?? []} highlight={scene.highlight} t={t} size={p.size ?? 84} align={p.align ?? 'center'} />
		</AbsoluteFill>
	);
};
