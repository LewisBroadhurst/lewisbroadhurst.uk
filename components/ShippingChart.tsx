import type { LoadedShippingRecord } from '@/lib/github/load';
import { summarise } from '@/lib/github/shipping';
import { formatDay } from '@/lib/live/facts';

export function ShippingChart({ record }: { record: LoadedShippingRecord }) {
	const { candles } = record;
	const { mergedPRs, busiestWeek } = summarise(candles);
	if (!busiestWeek) return null;
	const peak = Math.max(1, ...candles.map(c => c.total));
	const month = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
	const weeks = candles.map(c => ({ total: c.total, prs: c.mergedPRs, label: 'Week of ' + formatDay(c.weekStart) }));
	return (
		<figure data-shipping={JSON.stringify(weeks)} className="overflow-hidden rounded-2xl border border-border bg-[#080c14] text-slate-100">
			<p className="px-5 pt-5 text-lg font-semibold tracking-tight">
				{mergedPRs.toLocaleString('en-GB')} PRs merged since {month(candles[0].weekStart)}
			</p>
			<div
				data-stage=""
				className="relative mx-auto h-64 w-[92%] touch-pan-y sm:h-80"
				style={{ background: 'radial-gradient(ellipse,#122338,transparent 72%)' }}
			>
				<div aria-hidden="true" className="absolute inset-x-0 top-[12%] bottom-[7%] flex items-end justify-around">
					{weeks.map(c => (
						<div
							key={c.label}
							className="rounded-t-sm bg-gradient-to-r from-slate-400 to-slate-600"
							style={{ width: 80 / weeks.length + '%', height: (100 * c.total) / peak + '%' }}
						/>
					))}
				</div>
				<div className="absolute inset-0 z-10 flex">
					{weeks.map((c, i) => (
						<button
							key={c.label}
							type="button"
							className="group relative flex-1 cursor-crosshair focus-visible:outline-sky-300"
							aria-label={`${c.label}, ${c.total} contributions, ${c.prs} PRs merged`}
							aria-pressed={candles[i] === busiestWeek}
						>
							<span className="absolute bottom-0 left-1/2 h-1 w-px bg-slate-600 group-aria-pressed:h-3 group-aria-pressed:bg-sky-300" />
						</button>
					))}
				</div>
			</div>
			<div className="mx-auto mt-2 flex w-[92%] justify-around font-mono text-xs text-slate-400">
				{candles.map((c, i) =>
					i === 0 || month(c.weekStart) !== month(candles[i - 1].weekStart) ? <span key={c.weekStart}>{month(c.weekStart)}</span> : null,
				)}
			</div>
			<output className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 px-5 py-4 font-mono text-xs text-sky-200">
				<span>{weeks[candles.indexOf(busiestWeek)].label}</span>
				<span>
					{busiestWeek.total} contributions · {busiestWeek.mergedPRs} PRs merged
				</span>
			</output>
		</figure>
	);
}
