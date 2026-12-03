import React from 'react';
import {Composition} from 'remotion';
import {sb, totalFrames} from './storyboard';
import {Video} from './Video';

// One composition per format in storyboard.json: Main-16x9, Main-9x16, Main-1x1 …
// Each is a native layout (not a crop), so text is placed for that frame's shape.
export const RemotionRoot: React.FC = () => (
	<>
		{Object.entries(sb.formats).map(([tag, [w, h]]) => (
			<Composition
				key={tag}
				id={`Main-${tag}`}
				component={Video}
				durationInFrames={Math.max(1, totalFrames())}
				fps={sb.fps}
				width={w}
				height={h}
			/>
		))}
	</>
);
