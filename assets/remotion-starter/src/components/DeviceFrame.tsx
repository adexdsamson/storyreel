import React from 'react';

type Props = {
	kind: 'browser' | 'phone' | 'none';
	screenW: number; // the screen's own pixel size (what the UI component is laid out at)
	screenH: number;
	boxW: number; // space available in the frame, in video pixels
	boxH: number;
	url?: string;
	children: React.ReactNode;
};

// Fits a product screen into the available box and draws browser or phone chrome around it.
export const DeviceFrame: React.FC<Props> = ({kind, screenW, screenH, boxW, boxH, url, children}) => {
	const chrome = kind === 'browser' ? 44 : 0;
	const bezel = kind === 'phone' ? 18 : 0;
	const outerW = screenW + bezel * 2;
	const outerH = screenH + chrome + bezel * 2;
	const s = Math.min(boxW / outerW, boxH / outerH);
	return (
		<div style={{width: outerW * s, height: outerH * s, position: 'relative'}}>
			<div
				style={{
					width: outerW,
					height: outerH,
					transform: `scale(${s})`,
					transformOrigin: '0 0',
					borderRadius: kind === 'phone' ? 64 : 14,
					background: kind === 'phone' ? '#0d0f13' : '#fff',
					padding: bezel,
					boxShadow: kind === 'none' ? 'none' : '0 40px 120px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.25)',
					overflow: 'hidden',
				}}
			>
				{kind === 'browser' ? (
					<div style={{height: chrome, background: '#ECEFF3', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
						{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
							<span key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />
						))}
						<div
							style={{
								marginLeft: 16,
								flex: 1,
								maxWidth: 520,
								height: 26,
								borderRadius: 7,
								background: '#fff',
								color: '#6B7280',
								fontSize: 14,
								fontFamily: 'system-ui, sans-serif',
								display: 'flex',
								alignItems: 'center',
								paddingLeft: 12,
							}}
						>
							{url ?? ''}
						</div>
					</div>
				) : null}
				<div
					style={{
						width: screenW,
						height: screenH,
						position: 'relative',
						overflow: 'hidden',
						borderRadius: kind === 'phone' ? 48 : 0,
						background: '#fff',
					}}
				>
					{children}
				</div>
			</div>
		</div>
	);
};
