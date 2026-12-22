import { useState } from 'react';
import { ErpRoute } from '../config/site';
import { Batch, StreamType } from '../mocks/erpData';
import { formatCurrencyINR } from '../services/erpService';
import { PortalImage } from '../components/PortalImage';

interface BatchesPageProps {
  batches: Batch[];
  onNavigate: (route: ErpRoute, batchId?: string) => void;
}

const STREAM_FILTERS: Array<'All' | StreamType> = [
  'All',
  'Science',
  'Commerce',
  'Foundation',
];

export function BatchesPage({ batches, onNavigate }: BatchesPageProps) {
  const [streamFilter, setStreamFilter] = useState<'All' | StreamType>('All');

  const filtered =
    streamFilter === 'All'
      ? batches
      : batches.filter((b) => b.stream === streamFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Course batches
          </h2>
          <p className="text-sm text-slate-500">
            {filtered.length} active batch{filtered.length === 1 ? '' : 'es'} scheduled
          </p>
        </div>

        <div
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Filter by stream"
        >
          {STREAM_FILTERS.map((stream) => {
            const active = streamFilter === stream;
            return (
              <button
                key={stream}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStreamFilter(stream)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {stream}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((batch) => {
          const pct = Math.min(
            100,
            Math.round((batch.enrolled / batch.capacity) * 100),
          );
          return (
            <article
              key={batch.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <PortalImage
                  src={batch.imageUrl}
                  alt={`${batch.name} classroom`}
                  fallbackTitle={batch.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-500">
                  {batch.code} · {batch.stream} · {batch.grade}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {batch.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {batch.description}
                </p>

                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Lead faculty</dt>
                    <dd className="font-medium text-slate-900">{batch.faculty}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Schedule</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {batch.schedule}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Classroom</dt>
                    <dd className="font-medium text-slate-900">{batch.room}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Annual tuition</dt>
                    <dd className="font-mono font-semibold tabular-nums text-slate-900">
                      {formatCurrencyINR(batch.annualFee)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Capacity</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {batch.enrolled}/{batch.capacity} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#4f46e5]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('attendance', batch.id)}
                    className="flex-1 rounded-lg bg-[#4f46e5] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4338ca] whitespace-nowrap"
                  >
                    Mark attendance
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('students', batch.id)}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    View students
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
