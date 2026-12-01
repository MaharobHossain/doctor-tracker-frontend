'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PatientFormModal } from '@/components/patients/PatientFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { apiRequest } from '@/lib/api';
import { formatDate } from '@/lib/formatters';
import { DoctorSummary, PaginationMeta, Patient, PatientStatus } from '@/types';

interface PatientsListResponse {
  items: Patient[];
  pagination: PaginationMeta;
}

interface PatientFilterOptions {
  conditions: string[];
  statuses: PatientStatus[];
  doctors: DoctorSummary[];
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [filterOptions, setFilterOptions] = useState<PatientFilterOptions>({
    conditions: [],
    statuses: ['Active', 'Under Observation', 'Recovered', 'Critical'],
    doctors: [],
  });

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [condition, setCondition] = useState('');
  const [status, setStatus] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const options = await apiRequest<PatientFilterOptions>('/patients/filters');
      setFilterOptions(options);
    } catch {
      // Non-blocking fallback
    }
  }, []);

  const fetchPatients = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest<PatientsListResponse>('/patients', {
          params: {
            page,
            limit: 10,
            search: debouncedSearch,
            condition,
            status,
            doctorId,
            startDate,
            endDate,
          },
          signal,
        });
        setPatients(data.items);
        setPagination(data.pagination);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load patients');
      } finally {
        setLoading(false);
      }
    },
    [page, debouncedSearch, condition, status, doctorId, startDate, endDate]
  );

  useEffect(() => {
    void fetchFilterOptions();
  }, [fetchFilterOptions]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchPatients(controller.signal);
    return () => controller.abort();
  }, [fetchPatients]);

  const handleResetFilters = () => {
    setSearch('');
    setCondition('');
    setStatus('');
    setDoctorId('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasFilters = Boolean(
    search || condition || status || doctorId || startDate || endDate
  );

  const handleConfirmDelete = async () => {
    if (!patientToDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/patients/${patientToDelete._id}`, { method: 'DELETE' });
      setPatientToDelete(null);
      void fetchFilterOptions();
      void fetchPatients();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete patient');
    } finally {
      setDeleting(false);
    }
  };

  const openCreateModal = () => {
    setEditingPatient(null);
    setModalOpen(true);
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setModalOpen(true);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#0b0f19]">
              Patients Registry
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Search, filter by clinical condition or visit date, and edit or remove
              patient records across all doctors.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b0f19] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add Patient
          </button>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search patient name, condition, phone..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#0b0f19] placeholder-slate-400 outline-none focus:border-[#0b0f19]"
              />
            </div>

            <select
              aria-label="Filter by condition"
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            >
              <option value="">All Conditions</option>
              {filterOptions.conditions.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            >
              <option value="">All Statuses</option>
              {filterOptions.statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by assigned doctor"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            >
              <option value="">All Doctors</option>
              {filterOptions.doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-medium text-slate-500">
              Visit Date Range:
            </span>
            <input
              type="date"
              aria-label="Visit start date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#0b0f19]"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              aria-label="Visit end date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#0b0f19]"
            />
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading && patients.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : patients.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No patients match your search"
            description="Adjust your condition, status, doctor, or date-range filters to see matching patients."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b0f19] hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="rounded-lg bg-[#0b0f19] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Add First Patient
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Condition</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Assigned Doctor</th>
                    <th className="px-5 py-3.5">Visit Date</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {patients.map((patient) => {
                    const assignedDoc =
                      typeof patient.doctorId === 'object' ? patient.doctorId : null;
                    return (
                      <tr key={patient._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#0b0f19]">
                            {patient.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {patient.age} yrs · {patient.gender}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-800">
                          {patient.condition}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={patient.status} />
                        </td>
                        <td className="px-5 py-4">
                          {assignedDoc ? (
                            <Link
                              href={`/doctors/${assignedDoc._id}`}
                              className="group block"
                            >
                              <span className="font-medium text-[#0b0f19] group-hover:underline">
                                {assignedDoc.name}
                              </span>
                              <span className="block text-xs text-slate-500">
                                {assignedDoc.specialization}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(patient.visitDate)}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          <p>{patient.phone}</p>
                          {patient.email && (
                            <p className="text-slate-400">{patient.email}</p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(patient)}
                              aria-label={`Edit ${patient.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#0b0f19] hover:text-[#0b0f19]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setPatientToDelete(patient)}
                              aria-label={`Delete ${patient.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200 md:hidden">
              {patients.map((patient) => {
                const assignedDoc =
                  typeof patient.doctorId === 'object' ? patient.doctorId : null;
                return (
                  <div key={patient._id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0b0f19]">
                          {patient.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {patient.age} yrs · {patient.gender} · {patient.condition}
                        </p>
                      </div>
                      <StatusBadge status={patient.status} />
                    </div>

                    {assignedDoc && (
                      <p className="text-xs text-slate-600">
                        Doctor:{' '}
                        <Link
                          href={`/doctors/${assignedDoc._id}`}
                          className="font-medium text-[#0b0f19] underline"
                        >
                          {assignedDoc.name}
                        </Link>
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Visit: {formatDate(patient.visitDate)}</span>
                      <span>{patient.phone}</span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(patient)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPatientToDelete(patient)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </div>

      <PatientFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        doctors={filterOptions.doctors}
        patient={editingPatient}
        onSaved={() => {
          void fetchFilterOptions();
          void fetchPatients();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Patient Record"
        description={`Are you sure you want to permanently delete "${patientToDelete?.name}" from the registry?`}
        confirmLabel="Delete Patient"
        isSubmitting={deleting}
      />
    </AppShell>
  );
}
