import React from 'react';
import {AbsoluteFill} from 'remotion';
import {sb} from '../storyboard';

// Brand gradient plus a soft vignette, so the film has depth instead of a flat fill.
export const Background: React.FC<{frame: number}> = ({frame}) => {
	const {bg, bg2} = sb.brand;
	const angle = 160 + Math.sin(frame / 240) * 6; // very slow breathing
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(${angle}deg, ${bg} 0%, ${bg2 ?? bg} 100%)`}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.28) 100%)'}} />
		</AbsoluteFill>
	);
};
