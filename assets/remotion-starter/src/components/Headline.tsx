import React from 'react';
import {enter, stagger} from '../lib/ease';
import {useLayout} from '../lib/layout';
import {font, sb} from '../storyboard';

type Props = {
	lines: string[];
	highlight?: string[];
	t: number; // seconds into the scene
	at?: number; // when the first word starts
	size?: number; // px at 1920x1080; scaled per format
	align?: 'center' | 'left';
	color?: string;
	weight?: number;
};

// Words rise in one by one; highlighted phrases take the accent colour.
export const Headline: React.FC<Props> = ({lines, highlight = [], t, at = 0.1, size, align = 'center', color, weight = 800}) => {
	const L = useLayout();
	const px = (size ?? 68) * L.u;
	let i = 0;
	return (
		<div
			style={{
				fontFamily: font('head'),
				fontWeight: weight,
				fontSize: px,
				lineHeight: 1.1,
				letterSpacing: '-0.027em',
				fontVariantNumeric: 'tabular-nums',
				color: color ?? sb.brand.fg,
				textAlign: align,
				textWrap: 'balance',
			}}
		>
			{lines.map((line, li) => {
				const hot = hotRanges(line, highlight);
				return (
					<div key={li}>
						{line.split(/(\s+)/).map((w, wi, arr) => {
							if (/^\s+$/.test(w)) return w;
							const start = arr.slice(0, wi).join('').length;
							const isHot = hot.some(([a, b]) => start >= a && start < b);
							const style = enter(t, at + stagger(i++), 0.5, 26 * L.u);
							return (
								<span key={wi} style={{display: 'inline-block', ...style, color: isHot ? sb.brand.accent : undefined}}>
									{w}
								</span>
							);
						})}
					</div>
				);
			})}
		</div>
	);
};

const hotRanges = (line: string, phrases: string[]) =>
	phrases.flatMap((p) => {
		const i = p ? line.indexOf(p) : -1;
		return i >= 0 ? [[i, i + p.length] as [number, number]] : [];
	});
