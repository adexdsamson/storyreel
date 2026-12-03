import type React from 'react';
import {ExampleDashboard} from './ExampleDashboard';

// Rebuilt product screens. Each gets {t, width, height, ...screenProps} and lays itself out
// at the screen's own pixel size. Reference them from storyboard.json: "props": {"screen": "ExampleDashboard"}.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const screens: Record<string, React.FC<any>> = {
	ExampleDashboard,
};
