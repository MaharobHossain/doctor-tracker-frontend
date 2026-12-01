'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { AddDoctorPatientModal } from '@/components/doctors/AddDoctorPatientModal';
import { AppShell } from '@/components/layout/AppShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { apiRequest } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/formatters';
import { Doctor, PaginationMeta, Patient } from '@/types';

interface DoctorPatientsResponse {
  items: Patient[];
  filters: {
    conditions: string[];
  };
  pagination: PaginationMeta;
}

export default function DoctorDetailsPage() {
  const params = useParams<{ id: string }>();
  const doctorId = params.id;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [condition, setCondition] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDoctor = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingDoctor(true);
      try {
        const data = await apiRequest<{ doctor: Doctor }>(`/doctors/${doctorId}`, {
          signal,
        });
        setDoctor(data.doctor);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load doctor profile');
      } finally {
        setLoadingDoctor(false);
      }
    },
    [doctorId]
  );

  const fetchPatients = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingPatients(true);
      try {
        const data = await apiRequest<DoctorPatientsResponse>(
          `/doctors/${doctorId}/patients`,
          {
            params: {
              page,
              limit: 10,
              search: debouncedSearch,
              condition,
              status,
              startDate,
              endDate,
            },
            signal,
          }
        );
        setPatients(data.items);
        setConditions(data.filters.conditions);
        setPagination(data.pagination);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(
          err instanceof Error ? err.message : 'Failed to load assigned patients'
        );
      } finally {
        setLoadingPatients(false);
      }
    },
    [doctorId, page, debouncedSearch, condition, status, startDate, endDate]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchDoctor(controller.signal);
    return () => controller.abort();
  }, [fetchDoctor]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchPatients(controller.signal);
    return () => controller.abort();
  }, [fetchPatients]);

  const handleResetFilters = () => {
    setSearch('');
    setCondition('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasFilters = Boolean(search || condition || status || startDate || endDate);

  const handleConfirmDelete = async () => {
    if (!patientToDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/doctors/${doctorId}/patients/${patientToDelete._id}`, {
        method: 'DELETE',
      });
      setPatientToDelete(null);
      void fetchDoctor();
      void fetchPatients();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove patient');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-[#0b0f19]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Doctors
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-[#0b0f19]">
            {doctor?.name || 'Doctor Profile'}
          </span>
        </div>

        {loadingDoctor && !doctor ? (
          <div className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white" />
        ) : (
          doctor && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#0b0f19] text-lg font-semibold text-white">
                    {getInitials(doctor.name)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-semibold tracking-tight text-[#0b0f19]">
                        {doctor.name}
                      </h1>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {doctor.specialization}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {doctor.hospital}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {doctor.email}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {doctor.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        Joined {formatDate(doctor.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start lg:self-center">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Assigned Patients
                    </p>
                    <p className="text-xl font-semibold text-[#0b0f19]">
                      {doctor.patientCount ?? pagination.total}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0b0f19] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    Add Patient
                  </button>
                </div>
              </div>
            </section>
          )
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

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
                placeholder="Search assigned patients..."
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
              {conditions.map((c) => (
                <option key={c} value={c}>
                  {c}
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
              <option value="Active">Active</option>
              <option value="Under Observation">Under Observation</option>
              <option value="Recovered">Recovered</option>
              <option value="Critical">Critical</option>
            </select>

            <input
              type="date"
              aria-label="Visit date from"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            />

            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label="Visit date to"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
              />
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Reset filters"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {loadingPatients && patients.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : patients.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No patients found under this doctor"
            description={
              hasFilters
                ? 'No assigned patients match the selected filters.'
                : 'Add a new patient directly under this physician to start tracking care.'
            }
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
                  onClick={() => setAddModalOpen(true)}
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
                    <th className="px-5 py-3.5">Age / Gender</th>
                    <th className="px-5 py-3.5">Condition</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Visit Date</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {patients.map((patient) => (
                    <tr key={patient._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0b0f19]">{patient.name}</p>
                        {patient.notes && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {patient.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {patient.age} yrs · {patient.gender}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {patient.condition}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={patient.status} />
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
                        <button
                          type="button"
                          onClick={() => setPatientToDelete(patient)}
                          aria-label={`Remove ${patient.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200 md:hidden">
              {patients.map((patient) => (
                <div key={patient._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#0b0f19]">{patient.name}</p>
                      <p className="text-xs text-slate-500">
                        {patient.age} yrs · {patient.gender} · {patient.condition}
                      </p>
                    </div>
                    <StatusBadge status={patient.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Visit: {formatDate(patient.visitDate)}</span>
                    <span>{patient.phone}</span>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setPatientToDelete(patient)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove from list
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </div>

      {doctor && (
        <AddDoctorPatientModal
          isOpen={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          doctorId={doctor._id}
          doctorName={doctor.name}
          onAdded={() => {
            setPage(1);
            void fetchDoctor();
            void fetchPatients();
          }}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Patient from Doctor List"
        description={`Are you sure you want to delete "${patientToDelete?.name}" from ${
          doctor?.name || 'this doctor'
        }'s patient list? This action cannot be undone.`}
        confirmLabel="Delete Patient"
        isSubmitting={deleting}
      />
    </AppShell>
  );
}
