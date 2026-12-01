'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, RefreshCw } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { DashboardAnalytics } from '@/types';
import { DateTrendsChart } from './DateTrendsChart';
import { DoctorsLoadChart } from './DoctorsLoadChart';
import { KpiCards } from './KpiCards';

const RANGE_PRESETS = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
];

export function DashboardView() {
  const [days, setDays] = useState<number>(14);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string | number> = {};
        if (startDate && endDate) {
          params.startDate = startDate;
          params.endDate = endDate;
        } else {
          params.days = days;
        }

        const data = await apiRequest<DashboardAnalytics>('/dashboard/analytics', {
          params,
          signal,
        });
        setAnalytics(data);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(
          err instanceof Error ? err.message : 'Failed to load dashboard analytics'
        );
      } finally {
        setLoading(false);
      }
    },
    [days, startDate, endDate]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadAnalytics(controller.signal);
    return () => controller.abort();
  }, [loadAnalytics]);

  const handlePresetClick = (presetDays: number) => {
    setStartDate('');
    setEndDate('');
    setDays(presetDays);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0b0f19]">
            Clinical Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time overview of doctor capacity, patient intake, and date-based
            trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {RANGE_PRESETS.map((preset) => {
              const active = !startDate && !endDate && days === preset.days;
              return (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() => handlePresetClick(preset.days)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#0b0f19] text-white'
                      : 'text-slate-600 hover:text-[#0b0f19]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-slate-700 outline-none"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-slate-700 outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && !analytics ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : (
        analytics && (
          <>
            <KpiCards summary={analytics.summary} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DateTrendsChart data={analytics.dateStats} />
              <DoctorsLoadChart data={analytics.patientsPerDoctor} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[#0b0f19]">
                      Top Clinical Conditions
                    </h2>
                    <p className="text-xs text-slate-500">
                      Most prevalent diagnoses across active and recovered patients
                    </p>
                  </div>
                  <Link
                    href="/patients"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0b0f19] hover:underline"
                  >
                    Manage patients
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {analytics.conditionBreakdown.map((item) => {
                    const max = analytics.conditionBreakdown[0]?.count || 1;
                    const pct = Math.round((item.count / max) * 100);
                    return (
                      <div key={item.condition} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {item.condition}
                          </span>
                          <span className="font-semibold text-[#0b0f19]">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0b0f19]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[#0b0f19]">
                      Specializations Directory
                    </h2>
                    <p className="text-xs text-slate-500">
                      Physician coverage across medical departments
                    </p>
                  </div>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0b0f19] hover:underline"
                  >
                    View doctors
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {analytics.specializationBreakdown.map((item) => {
                    const max = analytics.specializationBreakdown[0]?.count || 1;
                    const pct = Math.round((item.count / max) * 100);
                    return (
                      <div key={item.specialization} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {item.specialization}
                          </span>
                          <span className="font-semibold text-[#0b0f19]">
                            {item.count} {item.count === 1 ? 'doctor' : 'doctors'}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
