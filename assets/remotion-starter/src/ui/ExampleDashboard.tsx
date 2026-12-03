import React from 'react';
import {easeOut, prog} from '../lib/ease';

// The pattern for a rebuilt product screen: a static layout at the screen's own size (1440x900),
// plus a few things driven by `t` (seconds into the scene). Replace with the real product's
// labels, fonts and colours, taken from its source code (see references/remotion.md).
// All data here is made up on purpose: "Acme Co", "Vendor A".

type Props = {t: number; width: number; height: number; flipAt?: number};

const C = {ink: '#1B2130', mut: '#6B7280', line: '#E6E8EC', brand: '#2F5BEA', bg: '#F7F8FA', ok: '#16A34A', warn: '#D97706'};

const rows = [
	{id: 'CTR-1042', name: 'Office Fit-out', vendor: 'Vendor A', value: 1240000, status: 'Active'},
	{id: 'CTR-1043', name: 'Substation Maintenance', vendor: 'Vendor B', value: 386500, status: 'Active'},
	{id: 'CTR-1047', name: 'Fleet Telematics', vendor: 'Vendor C', value: 92000, status: 'In review'},
	{id: 'CTR-1051', name: 'Site Security Services', vendor: 'Vendor D', value: 410000, status: 'Active'},
	{id: 'CTR-1052', name: 'Water Treatment Retrofit', vendor: 'Vendor A', value: 2150000, status: 'In review'},
];

const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

export const ExampleDashboard: React.FC<Props> = ({t, width, height, flipAt = 2.2}) => {
	const count = easeOut(prog(t, 0.4, 1.6));
	return (
		<div style={{width, height, display: 'flex', background: C.bg, fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif', color: C.ink}}>
			<aside style={{width: 232, background: '#fff', borderRight: `1px solid ${C.line}`, padding: '28px 20px'}}>
				<div style={{fontWeight: 800, fontSize: 22, color: C.brand, marginBottom: 32}}>Acme</div>
				{['Dashboard', 'Contracts', 'Vendors', 'Approvals', 'Reports'].map((x, i) => (
					<div key={x} style={{padding: '10px 12px', borderRadius: 8, marginBottom: 4, fontSize: 16, fontWeight: i === 1 ? 600 : 500, background: i === 1 ? '#EEF2FF' : 'transparent', color: i === 1 ? C.brand : C.mut}}>
						{x}
					</div>
				))}
			</aside>
			<main style={{flex: 1, padding: '32px 40px'}}>
				<div style={{fontSize: 28, fontWeight: 700, marginBottom: 24}}>Contracts</div>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 28}}>
					{[
						{label: 'Active contracts', v: 12 * count, f: (n: number) => Math.round(n).toString()},
						{label: 'Committed value', v: 4278500 * count, f: money},
						{label: 'Awaiting review', v: 2 * count, f: (n: number) => Math.round(n).toString()},
					].map((k) => (
						<div key={k.label} style={{background: '#fff', border: `1px solid ${C.line}`, borderRadius: 12, padding: '20px 22px'}}>
							<div style={{fontSize: 15, color: C.mut, marginBottom: 8}}>{k.label}</div>
							<div style={{fontSize: 34, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>{k.f(k.v)}</div>
						</div>
					))}
				</div>
				<div style={{background: '#fff', border: `1px solid ${C.line}`, borderRadius: 12, overflow: 'hidden'}}>
					<div style={{display: 'grid', gridTemplateColumns: '130px 1fr 150px 170px 140px', padding: '14px 22px', fontSize: 14, color: C.mut, borderBottom: `1px solid ${C.line}`}}>
						<span>ID</span>
						<span>Contract</span>
						<span>Vendor</span>
						<span>Value</span>
						<span>Status</span>
					</div>
					{rows.map((r, i) => {
						const e = easeOut(prog(t, 0.5 + i * 0.12, 0.9 + i * 0.12));
						// The first "In review" row flips to Approved at flipAt: a visible effect a cursor click can cause.
						const flipped = r.id === 'CTR-1047' && t >= flipAt;
						const status = flipped ? 'Approved' : r.status;
						const col = status === 'In review' ? C.warn : C.ok;
						const pop = flipped ? 1 + 0.06 * Math.sin(Math.PI * Math.min(1, (t - flipAt) / 0.3)) : 1;
						return (
							<div key={r.id} style={{display: 'grid', gridTemplateColumns: '130px 1fr 150px 170px 140px', padding: '16px 22px', fontSize: 16, borderBottom: `1px solid ${C.line}`, opacity: e, transform: `translateY(${(1 - e) * 10}px)`}}>
								<span style={{color: C.mut}}>{r.id}</span>
								<span style={{fontWeight: 600}}>{r.name}</span>
								<span>{r.vendor}</span>
								<span style={{fontVariantNumeric: 'tabular-nums'}}>{money(r.value)}</span>
								<span>
									<span style={{display: 'inline-block', transform: `scale(${pop})`, fontSize: 14, fontWeight: 600, color: col, background: `${col}1A`, borderRadius: 999, padding: '4px 12px'}}>{status}</span>
								</span>
							</div>
						);
					})}
				</div>
			</main>
		</div>
	);
};
