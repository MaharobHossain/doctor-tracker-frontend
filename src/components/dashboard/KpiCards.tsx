'use client';

import React from 'react';
import { Activity, Stethoscope, UserCheck, Users } from 'lucide-react';
import { DashboardAnalytics } from '@/types';

interface KpiCardsProps {
  summary: DashboardAnalytics['summary'];
}

export const KpiCards = React.memo(function KpiCards({ summary }: KpiCardsProps) {
  const cards = [
    {
      label: 'Total Doctors',
      value: summary.totalDoctors,
      subtext: 'Registered specialists',
      icon: Stethoscope,
      accent: 'bg-[#0b0f19] text-white',
    },
    {
      label: 'Total Patients',
      value: summary.totalPatients,
      subtext: `${summary.recoveredCases} recovered cases`,
      icon: Users,
      accent: 'bg-slate-100 text-[#0b0f19]',
    },
    {
      label: 'Patients per Doctor',
      value: summary.avgPatientsPerDoctor,
      subtext: 'Average caseload ratio',
      icon: UserCheck,
      accent: 'bg-slate-100 text-[#0b0f19]',
    },
    {
      label: 'Active Clinical Cases',
      value: summary.activeCases,
      subtext: `${summary.criticalCases} critical priority`,
      icon: Activity,
      accent: 'bg-slate-100 text-[#0b0f19]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-[#0b0f19]">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{card.subtext}</p>
          </div>
        );
      })}
    </div>
  );
});
