import type React from 'react';
import type {SceneProps} from './SceneShell';

// Custom scenes: build a component taking {scene, t, dur} and register it here.
// Use it from storyboard.json with "type": "custom", "props": {"component": "MyScene"}.
export const customScenes: Record<string, React.FC<SceneProps>> = {};
