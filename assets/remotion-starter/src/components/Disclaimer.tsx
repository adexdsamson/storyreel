import React from 'react';
import {useLayout} from '../lib/layout';

// Small, low-contrast, always on screen when it applies (see references/data-and-claims.md).
export const Disclaimer: React.FC<{text: string}> = ({text}) => {
	const L = useLayout();
	return (
		<div
			style={{
				position: 'absolute',
				right: L.portrait ? undefined : L.margin + 8,
				left: L.portrait ? 0 : undefined,
				width: L.portrait ? '100%' : undefined,
				textAlign: L.portrait ? 'center' : 'right',
				bottom: L.portrait ? L.height * 0.035 : L.margin - 6,
				fontFamily: '"Segoe UI", system-ui, sans-serif',
				fontSize: 16 * Math.max(1, L.u),
				color: 'rgba(255,255,255,0.38)',
			}}
		>
			{text}
		</div>
	);
};
