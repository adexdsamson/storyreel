import React from 'react';
import {AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './components/Background';
import {Captions} from './components/Captions';
import {Disclaimer} from './components/Disclaimer';
import {FilmOverlay, Graded} from './components/FilmLook';
import {loadFonts} from './fonts';
import {SceneShell} from './scenes/SceneShell';
import {sb, sceneStarts, toFrames, totalSeconds, VOICE_LEAD} from './storyboard';

loadFonts();

// Voice windows [start, end] in film seconds, for ducking the music under narration.
const voiceWindows = (): [number, number][] => {
	const starts = sceneStarts();
	return sb.scenes
		.map((s, i) => (s.voiceDuration ? ([starts[i] + VOICE_LEAD, starts[i] + VOICE_LEAD + s.voiceDuration] as [number, number]) : null))
		.filter((w): w is [number, number] => w !== null);
};

const MusicBed: React.FC = () => {
	const {fps} = useVideoConfig();
	if (!sb.music?.src) return null;
	const base = sb.music.volume ?? 0.32;
	const total = totalSeconds();
	const windows = voiceWindows();
	const volume = (f: number) => {
		const t = f / fps;
		const fadeIn = Math.min(1, t / 0.5);
		const fadeOut = Math.min(1, Math.max(0, (total - t) / 1.5));
		// Duck to ~0.4x under the voice, with 0.25 s ramps either side.
		let duck = 1;
		for (const [a, b] of windows) {
			const d = t < a ? (a - t) / 0.25 : t > b ? (t - b) / 0.4 : 0;
			duck = Math.min(duck, 0.4 + 0.6 * Math.min(1, d));
		}
		return base * fadeIn * fadeOut * duck;
	};
	return <Audio src={staticFile(sb.music.src)} volume={volume} trimBefore={toFrames(sb.music.startAt ?? 0)} />;
};

export const Video: React.FC = () => {
	const frame = useCurrentFrame();
	const starts = sceneStarts();
	return (
		<AbsoluteFill style={{backgroundColor: sb.brand.bg}}>
			<Graded>
				<Background frame={frame} />
				<Series>
					{sb.scenes.map((scene) => (
						<Series.Sequence key={scene.id} name={scene.id} durationInFrames={toFrames(scene.duration)}>
							<SceneShell scene={scene} />
						</Series.Sequence>
					))}
				</Series>
			</Graded>
			<FilmOverlay />

			<MusicBed />

			{/* Narration: one file per scene, starting VOICE_LEAD after the picture. */}
			{sb.scenes.map((s, i) =>
				s.voiceDuration ? (
					<Sequence key={`vo-${s.id}`} name={`voice ${s.id}`} from={toFrames(starts[i] + VOICE_LEAD)}>
						<Audio src={staticFile(`voice/${s.id}.wav`)} />
					</Sequence>
				) : null,
			)}

			{/* SFX: times are seconds from each scene's start. */}
			{sb.scenes.flatMap((s, i) =>
				(s.sfx ?? []).map((fx, j) => (
					<Sequence key={`sfx-${s.id}-${j}`} name={`sfx ${s.id} ${j}`} from={Math.max(0, toFrames(starts[i] + fx.at))}>
						<Audio src={staticFile(fx.src)} volume={fx.volume ?? 0.55} />
					</Sequence>
				)),
			)}

			{sb.narrated && sb.captions ? <Captions /> : null}
			{sb.disclaimer ? <Disclaimer text={sb.disclaimer} /> : null}
		</AbsoluteFill>
	);
};
