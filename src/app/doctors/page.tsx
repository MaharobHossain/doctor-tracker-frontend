'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Stethoscope,
  Users,
} from 'lucide-react';
import { CreateDoctorModal } from '@/components/doctors/CreateDoctorModal';
import { AppShell } from '@/components/layout/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { apiRequest } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/formatters';
import { Doctor, PaginationMeta } from '@/types';

interface DoctorsListResponse {
  items: Doctor[];
  pagination: PaginationMeta;
}

interface DoctorFilterOptions {
  specializations: string[];
  hospitals: string[];
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [filterOptions, setFilterOptions] = useState<DoctorFilterOptions>({
    specializations: [],
    hospitals: [],
  });

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const options = await apiRequest<DoctorFilterOptions>('/doctors/filters');
      setFilterOptions(options);
    } catch {
      // Non-blocking fallback if filter options fail
    }
  }, []);

  const fetchDoctors = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest<DoctorsListResponse>('/doctors', {
          params: {
            page,
            limit: 10,
            search: debouncedSearch,
            specialization,
            hospital,
            startDate,
            endDate,
          },
          signal,
        });
        setDoctors(data.items);
        setPagination(data.pagination);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load doctors');
      } finally {
        setLoading(false);
      }
    },
    [page, debouncedSearch, specialization, hospital, startDate, endDate]
  );

  useEffect(() => {
    void fetchFilterOptions();
  }, [fetchFilterOptions]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchDoctors(controller.signal);
    return () => controller.abort();
  }, [fetchDoctors]);

  const handleResetFilters = () => {
    setSearch('');
    setSpecialization('');
    setHospital('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || specialization || hospital || startDate || endDate
  );

  const handleDoctorCreated = () => {
    setPage(1);
    void fetchFilterOptions();
    void fetchDoctors();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#0b0f19]">
              Doctors Directory
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage registered physicians, filter by specialty or date, and inspect
              assigned patient rosters.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b0f19] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add Doctor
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
                placeholder="Search name, email, phone, hospital..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#0b0f19] placeholder-slate-400 outline-none focus:border-[#0b0f19]"
              />
            </div>

            <select
              aria-label="Filter by specialization"
              value={specialization}
              onChange={(e) => {
                setSpecialization(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            >
              <option value="">All Specializations</option>
              {filterOptions.specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by hospital"
              value={hospital}
              onChange={(e) => {
                setHospital(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
            >
              <option value="">All Hospitals</option>
              {filterOptions.hospitals.map((hosp) => (
                <option key={hosp} value={hosp}>
                  {hosp}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="Registered from date"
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
                aria-label="Registered to date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0b0f19]"
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Reset filters"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#0b0f19]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading && doctors.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={<Stethoscope className="h-6 w-6" />}
            title="No doctors match your filters"
            description="Try adjusting your search criteria, date range, or register a new doctor."
            action={
              hasActiveFilters ? (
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
                  onClick={() => setCreateOpen(true)}
                  className="rounded-lg bg-[#0b0f19] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Register First Doctor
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
                    <th className="px-5 py-3.5">Physician</th>
                    <th className="px-5 py-3.5">Specialization</th>
                    <th className="px-5 py-3.5">Hospital</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Patients</th>
                    <th className="px-5 py-3.5">Registered</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {doctors.map((doctor) => (
                    <tr
                      key={doctor._id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0b0f19] text-xs font-semibold text-white">
                            {getInitials(doctor.name)}
                          </div>
                          <div>
                            <Link
                              href={`/doctors/${doctor._id}`}
                              className="font-semibold text-[#0b0f19] hover:underline"
                            >
                              {doctor.name}
                            </Link>
                            <p className="text-xs text-slate-500">{doctor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {doctor.specialization}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{doctor.hospital}</td>
                      <td className="px-5 py-4 text-slate-600">{doctor.phone}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0b0f19]">
                          <Users className="h-3.5 w-3.5 text-slate-500" />
                          {doctor.patientCount ?? 0}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(doctor.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/doctors/${doctor._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0b0f19] transition-colors hover:border-[#0b0f19] hover:bg-slate-50"
                        >
                          View Patients
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200 md:hidden">
              {doctors.map((doctor) => (
                <div key={doctor._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0b0f19] text-xs font-semibold text-white">
                        {getInitials(doctor.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-[#0b0f19]">{doctor.name}</p>
                        <p className="text-xs text-slate-500">
                          {doctor.specialization}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0b0f19]">
                      <Users className="h-3 w-3" />
                      {doctor.patientCount ?? 0}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.hospital}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.email}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {doctor.phone}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400">
                      Added {formatDate(doctor.createdAt)}
                    </span>
                    <Link
                      href={`/doctors/${doctor._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0b0f19] px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Manage Patients
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </div>

      <CreateDoctorModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleDoctorCreated}
      />
    </AppShell>
  );
}
