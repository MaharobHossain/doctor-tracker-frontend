import React from 'react';
import { STATUS_STYLES } from '@/lib/formatters';
import { PatientStatus } from '@/types';

export function StatusBadge({ status }: { status: PatientStatus }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Active;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
