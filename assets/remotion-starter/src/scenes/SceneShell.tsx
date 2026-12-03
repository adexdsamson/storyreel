import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOut, prog, sineInOut} from '../lib/ease';
import type {Scene} from '../storyboard';
import {LogoScene} from './LogoScene';
import {QuoteScene} from './QuoteScene';
import {customScenes} from './registry';
import {StatScene} from './StatScene';
import {TitleScene} from './TitleScene';
import {UIScene} from './UIScene';

export type SceneProps = {scene: Scene; t: number; dur: number};

const SceneTime = createContext<{t: number; dur: number}>({t: 0, dur: 1});
export const useSceneTime = () => useContext(SceneTime);

const ENTER = 0.3; // fade in from the background
const EXIT = 0.25; // fade out to the background: no double exposure between scenes

// Holds: props.hold = [at, seconds] freezes the scene's clock at `at` for `seconds`,
// so a reading-time fix doesn't slow the motion down.
const remap = (t: number, hold?: [number, number]) => {
	if (!hold) return t;
	const [at, d] = hold;
	return t < at ? t : t < at + d ? at : t - d;
};

export const SceneShell: React.FC<{scene: Scene}> = ({scene}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const raw = frame / fps;
	const hold = scene.props?.hold as [number, number] | undefined;
	const t = remap(raw, hold);
	const dur = scene.duration - (hold ? hold[1] : 0);
	const first = scene.props?.noEnter === true;
	const last = scene.props?.noExit === true;

	const opacity = (first ? 1 : easeOut(prog(raw, 0, ENTER))) * (last ? 1 : 1 - sineInOut(prog(raw, scene.duration - EXIT, scene.duration)));
	// A slow drift under every scene stitches the cuts into one film.
	const drift = scene.props?.drift === false ? 1 : 1 + 0.03 * prog(raw, 0, scene.duration);

	let body: React.ReactNode;
	const p: SceneProps = {scene, t, dur};
	switch (scene.type) {
		case 'title':
			body = <TitleScene {...p} />;
			break;
		case 'ui':
			body = <UIScene {...p} />;
			break;
		case 'stat':
			body = <StatScene {...p} />;
			break;
		case 'quote':
			body = <QuoteScene {...p} />;
			break;
		case 'logo':
			body = <LogoScene {...p} />;
			break;
		case 'custom': {
			const C = customScenes[scene.props?.component as string];
			body = C ? <C {...p} /> : <Missing name={String(scene.props?.component)} />;
			break;
		}
		default:
			body = <Missing name={String(scene.type)} />;
	}

	return (
		<SceneTime.Provider value={{t, dur}}>
			<AbsoluteFill style={{opacity, transform: `scale(${drift})`}}>{body}</AbsoluteFill>
		</SceneTime.Provider>
	);
};

const Missing: React.FC<{name: string}> = ({name}) => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: '#f55', fontSize: 40, fontFamily: 'monospace'}}>
		Unknown scene: {name}
	</AbsoluteFill>
);
