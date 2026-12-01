'use client';

import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardAnalytics } from '@/types';

interface DateTrendsChartProps {
  data: DashboardAnalytics['dateStats'];
}

export const DateTrendsChart = React.memo(function DateTrendsChart({
  data,
}: DateTrendsChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0b0f19]">
            Date-Based Clinical Activity
          </h2>
          <p className="text-xs text-slate-500">
            Daily patient visits and newly registered physicians across the selected
            window
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-50" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="patientsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0b0f19" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#0b0f19" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="doctorsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                borderRadius: '0.5rem',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Area
              type="monotone"
              dataKey="patients"
              name="Patient Visits"
              stroke="#0b0f19"
              strokeWidth={2}
              fill="url(#patientsFill)"
            />
            <Area
              type="monotone"
              dataKey="doctors"
              name="Doctors Added"
              stroke="#2563eb"
              strokeWidth={2}
              fill="url(#doctorsFill)"
            />
          </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
});
