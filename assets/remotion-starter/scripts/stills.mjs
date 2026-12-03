// One still per scene at its key moment → ../stills/<scene-id>.png
// Usage: node scripts/stills.mjs [format-tag] [scene-id …]
//   format-tag defaults to the first entry in storyboard.formats (e.g. 16x9)
// Key moment: props.keyAt (seconds into the scene) or 60% through the scene.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sbPath = path.resolve(root, '..', 'storyboard.json');
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));

const args = process.argv.slice(2);
const tags = Object.keys(sb.formats);
const tag = args[0] && tags.includes(args[0]) ? args.shift() : tags[0];
const only = new Set(args);
const outDir = path.resolve(root, '..', tag === tags[0] ? 'stills' : `stills-${tag}`);
fs.mkdirSync(outDir, {recursive: true});

console.log('Bundling…');
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts')});
const composition = await selectComposition({serveUrl, id: `Main-${tag}`});

let t = 0;
for (const s of sb.scenes) {
	const key = s.props?.keyAt ?? s.duration * 0.6;
	const frame = Math.min(composition.durationInFrames - 1, Math.round((t + key) * sb.fps));
	t += s.duration;
	if (only.size && !only.has(s.id)) continue;
	const output = path.join(outDir, `${s.id}.png`);
	await renderStill({composition, serveUrl, output, frame, imageFormat: 'png'});
	console.log(`${s.id}: frame ${frame} → ${path.relative(process.cwd(), output)}`);
}
