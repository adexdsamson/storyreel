import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, type CalloutSpec} from '../components/Callout';
import {Cursor} from '../components/Cursor';
import {DeviceFrame} from '../components/DeviceFrame';
import {Headline} from '../components/Headline';
import {easeOut, keyframes, prog} from '../lib/ease';
import {useLayout} from '../lib/layout';
import {screens} from '../ui/registry';
import type {SceneProps} from './SceneShell';

// A product screen in a device frame, with optional headline, camera, cursor and callouts.
// props: screen, frame ("browser"|"phone"|"none"), screenSize [w,h], url, tilt (keynote 3D),
//        camera [[t, zoom, focusX, focusY]], cursor [[t, x, y, click?]], callout {…} or [{…}]
//        portrait / square: {…} overrides any of these props for that frame shape (e.g. a tighter camera in 9:16)
export const UIScene: React.FC<SceneProps> = ({scene, t, dur}) => {
	const L = useLayout();
	const base = scene.props ?? {};
	const p = {...base, ...(L.portrait ? base.portrait : L.square ? base.square : null)};
	const kind = (p.frame ?? 'browser') as 'browser' | 'phone' | 'none';
	const [sw, sh] = (p.screenSize as [number, number]) ?? (kind === 'phone' ? [390, 844] : [1440, 900]);
	const Screen = screens[p.screen as string];
	const hasText = (scene.text ?? []).length > 0;

	const headH = hasText ? (L.portrait ? L.height * 0.16 : L.height * 0.2) : 0;
	const boxW = L.width - 2 * (L.portrait ? L.margin : L.margin + 60 * L.u);
	const boxH = L.height - L.safeTop - L.safeBottom - headH - 20 * L.u;

	// Camera: scale around a focus point in screen pixels; identity at zoom 1 centred.
	const cam = (p.camera as number[][]) ?? [];
	const [z, fx, fy] = cam.length ? keyframes(cam, t) : [1, sw / 2, sh / 2];
	// Clamp so the zoomed screen always covers the viewport (never pans past its edge).
	const tx = Math.min(0, Math.max(sw - sw * z, sw / 2 - fx * z));
	const ty = Math.min(0, Math.max(sh - sh * z, sh / 2 - fy * z));

	// Entry: the device rises in; keynote tilt eases from -22deg to -9deg.
	const e = easeOut(prog(t, 0.1, 0.9));
	const tilt = p.tilt ? `perspective(2400px) rotateY(${-22 + 13 * easeOut(prog(t, 0.1, Math.min(dur, 3)))}deg) rotateX(3deg)` : '';
	const callouts: CalloutSpec[] = p.callout ? (Array.isArray(p.callout) ? p.callout : [p.callout]) : [];

	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: L.portrait ? 'center' : 'flex-start', paddingTop: L.safeTop, paddingBottom: L.portrait ? L.safeBottom : 0}}>
			{hasText ? (
				<div style={{height: headH, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: `0 ${L.margin}px`}}>
					<Headline lines={scene.text ?? []} highlight={scene.highlight} t={t} size={p.size ?? 60} />
				</div>
			) : null}
			<div style={{opacity: e, transform: `translateY(${(1 - e) * 60 * L.u}px) ${tilt}`, marginTop: hasText || L.portrait ? 0 : 'auto', marginBottom: hasText || L.portrait ? 0 : 'auto'}}>
				<DeviceFrame kind={kind} screenW={sw} screenH={sh} boxW={boxW} boxH={boxH} url={p.url}>
					<div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`}}>
						{Screen ? <Screen t={t} width={sw} height={sh} {...(p.screenProps ?? {})} /> : <Placeholder name={String(p.screen)} />}
						{callouts.map((c, i) => (
							<Callout key={i} spec={c} t={t} />
						))}
						{p.cursor ? <Cursor keys={p.cursor as number[][]} t={t} /> : null}
						{p.debugGrid ? <DebugGrid w={sw} h={sh} /> : null}
					</div>
				</DeviceFrame>
			</div>
		</AbsoluteFill>
	);
};

const Placeholder: React.FC<{name: string}> = ({name}) => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: '#F3F4F6', color: '#9CA3AF', fontSize: 36, fontFamily: 'monospace'}}>
		screen "{name}" not in src/ui/registry.ts
	</AbsoluteFill>
);

// props.debugGrid: true draws a 100 px grid in screen pixels, to read cursor/callout/camera
// coordinates off a still. Remove it before the final render.
const DebugGrid: React.FC<{w: number; h: number}> = ({w, h}) => (
	<svg width={w} height={h} style={{position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none'}}>
		{Array.from({length: Math.ceil(w / 100)}, (_, i) => (
			<g key={`x${i}`}>
				<line x1={i * 100} y1={0} x2={i * 100} y2={h} stroke="rgba(255,0,80,0.35)" />
				<text x={i * 100 + 3} y={14} fontSize={13} fill="#ff0050">{i * 100}</text>
			</g>
		))}
		{Array.from({length: Math.ceil(h / 100)}, (_, i) => (
			<g key={`y${i}`}>
				<line x1={0} y1={i * 100} x2={w} y2={i * 100} stroke="rgba(255,0,80,0.35)" />
				<text x={3} y={i * 100 - 3} fontSize={13} fill="#ff0050">{i * 100}</text>
			</g>
		))}
	</svg>
);
