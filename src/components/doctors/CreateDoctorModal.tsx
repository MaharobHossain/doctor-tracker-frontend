'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ApiError, apiRequest } from '@/lib/api';
import { Doctor } from '@/types';

interface CreateDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (doctor: Doctor) => void;
}

const INITIAL_FORM = {
  name: '',
  specialization: '',
  hospital: '',
  phone: '',
  email: '',
};

export function CreateDoctorModal({
  isOpen,
  onClose,
  onCreated,
}: CreateDoctorModalProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setFieldErrors({});
    setErrorMessage(null);
    onClose();
  };

  const handleChange = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
    if (!form.specialization.trim()) errors.specialization = 'Specialization is required';
    if (!form.hospital.trim()) errors.hospital = 'Hospital is required';
    if (form.phone.trim().length < 7) errors.phone = 'Enter a valid phone number';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter a valid email';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest<{ doctor: Doctor }>('/doctors', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          specialization: form.specialization.trim(),
          hospital: form.hospital.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
        },
      });
      setForm(INITIAL_FORM);
      setFieldErrors({});
      onCreated(data.doctor);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details) setFieldErrors(err.details);
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to register doctor');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Register New Doctor"
      subtitle="Add a physician to the hospital directory."
    >
      {errorMessage && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Full Name *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Dr. Sarah Jenkins"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Specialization *
            </label>
            <input
              type="text"
              value={form.specialization}
              onChange={(e) => handleChange('specialization', e.target.value)}
              placeholder="Cardiology"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.specialization && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.specialization}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Hospital *
            </label>
            <input
              type="text"
              value={form.hospital}
              onChange={(e) => handleChange('hospital', e.target.value)}
              placeholder="City Heart Institute"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.hospital && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.hospital}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Phone Number *
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+1 (555) 234-8199"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Email Address *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="sarah.jenkins@cityheart.org"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
            )}
          </div>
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
            {submitting ? 'Saving...' : 'Create Doctor'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
