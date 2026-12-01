'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ApiError, apiRequest } from '@/lib/api';
import { getTodayDateInputValue } from '@/lib/formatters';
import { Patient, PatientGender, PatientStatus } from '@/types';

interface AddDoctorPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorId: string;
  doctorName: string;
  onAdded: (patient: Patient) => void;
}

const getInitialState = () => ({
  name: '',
  age: '',
  gender: 'Male' as PatientGender,
  phone: '',
  email: '',
  condition: '',
  status: 'Active' as PatientStatus,
  visitDate: '',
  notes: '',
});

export function AddDoctorPatientModal({
  isOpen,
  onClose,
  doctorId,
  doctorName,
  onAdded,
}: AddDoctorPatientModalProps) {
  const [form, setForm] = useState(getInitialState);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm((prev) => ({
      ...prev,
      visitDate: prev.visitDate || getTodayDateInputValue(),
    }));
  }, [isOpen]);

  const handleClose = () => {
    setForm(getInitialState());
    setFieldErrors({});
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) errors.name = 'Patient name is required';
    const numericAge = Number(form.age);
    if (form.age === '' || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      errors.age = 'Age must be between 0 and 130';
    }
    if (form.phone.trim().length < 7) errors.phone = 'Enter a valid phone number';
    if (!form.condition.trim()) errors.condition = 'Condition is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest<{ patient: Patient }>(
        `/doctors/${doctorId}/patients`,
        {
          method: 'POST',
          body: {
            name: form.name.trim(),
            age: numericAge,
            gender: form.gender,
            phone: form.phone.trim(),
            email: form.email.trim(),
            condition: form.condition.trim(),
            status: form.status,
            visitDate: form.visitDate,
            notes: form.notes.trim(),
          },
        }
      );
      setForm(getInitialState());
      setFieldErrors({});
      onAdded(data.patient);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details) setFieldErrors(err.details);
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to assign patient');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Patient"
      subtitle={`Assign a new patient record under ${doctorName}.`}
      maxWidthClass="max-w-xl"
    >
      {errorMessage && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Patient Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Amina Rahman"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Age *
            </label>
            <input
              type="number"
              min={0}
              max={130}
              value={form.age}
              onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              placeholder="42"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.age && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.age}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Gender *
            </label>
            <select
              value={form.gender}
              onChange={(e) =>
                setForm((p) => ({ ...p, gender: e.target.value as PatientGender }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Phone Number *
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+1 (555) 390-2211"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Clinical Condition *
            </label>
            <input
              type="text"
              value={form.condition}
              onChange={(e) => setForm((p) => ({ ...p, condition: e.target.value }))}
              placeholder="Hypertension"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.condition && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.condition}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({ ...p, status: e.target.value as PatientStatus }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            >
              <option value="Active">Active</option>
              <option value="Under Observation">Under Observation</option>
              <option value="Recovered">Recovered</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Email (Optional)
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="patient@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Visit Date
            </label>
            <input
              type="date"
              value={form.visitDate}
              onChange={(e) => setForm((p) => ({ ...p, visitDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Clinical Notes
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Initial observation or treatment notes..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-[#0b0f19] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? 'Adding...' : 'Add Patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
