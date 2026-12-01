'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ApiError, apiRequest } from '@/lib/api';
import { getTodayDateInputValue, toDateInputValue } from '@/lib/formatters';
import { DoctorSummary, Patient, PatientGender, PatientStatus } from '@/types';

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctors: DoctorSummary[];
  patient: Patient | null;
  onSaved: (patient: Patient) => void;
}

export function PatientFormModal({
  isOpen,
  onClose,
  doctors,
  patient,
  onSaved,
}: PatientFormModalProps) {
  const isEditing = Boolean(patient);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<PatientGender>('Male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [condition, setCondition] = useState('');
  const [status, setStatus] = useState<PatientStatus>('Active');
  const [doctorId, setDoctorId] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFieldErrors({});
    setErrorMessage(null);

    if (patient) {
      const assignedId =
        typeof patient.doctorId === 'string'
          ? patient.doctorId
          : patient.doctorId?._id || '';
      setName(patient.name);
      setAge(String(patient.age));
      setGender(patient.gender);
      setPhone(patient.phone);
      setEmail(patient.email || '');
      setCondition(patient.condition);
      setStatus(patient.status);
      setDoctorId(assignedId);
      setVisitDate(toDateInputValue(patient.visitDate) || getTodayDateInputValue());
      setNotes(patient.notes || '');
    } else {
      setName('');
      setAge('');
      setGender('Male');
      setPhone('');
      setEmail('');
      setCondition('');
      setStatus('Active');
      setDoctorId(doctors[0]?._id || '');
      setVisitDate(getTodayDateInputValue());
      setNotes('');
    }
  }, [isOpen, patient, doctors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = 'Patient name is required';
    const numericAge = Number(age);
    if (age === '' || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      errors.age = 'Age must be between 0 and 130';
    }
    if (phone.trim().length < 7) errors.phone = 'Enter a valid phone number';
    if (!condition.trim()) errors.condition = 'Condition is required';
    if (!doctorId) errors.doctorId = 'Please select an assigned doctor';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        age: numericAge,
        gender,
        phone: phone.trim(),
        email: email.trim(),
        condition: condition.trim(),
        status,
        doctorId,
        visitDate,
        notes: notes.trim(),
      };

      const data = isEditing
        ? await apiRequest<{ patient: Patient }>(`/patients/${patient!._id}`, {
            method: 'PUT',
            body: payload,
          })
        : await apiRequest<{ patient: Patient }>('/patients', {
            method: 'POST',
            body: payload,
          });

      onSaved(data.patient);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details) setFieldErrors(err.details);
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to save patient record');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Patient Record' : 'Register New Patient'}
      subtitle={
        isEditing
          ? 'Update clinical details, status, or physician assignment.'
          : 'Create a new patient record and assign a supervising doctor.'
      }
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Patient full name"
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
              value={age}
              onChange={(e) => setAge(e.target.value)}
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
              Assigned Doctor *
            </label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            >
              <option value="">Select physician...</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization})
                </option>
              ))}
            </select>
            {fieldErrors.doctorId && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.doctorId}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Gender *
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as PatientGender)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Clinical Condition *
            </label>
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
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
              value={status}
              onChange={(e) => setStatus(e.target.value as PatientStatus)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            >
              <option value="Active">Active</option>
              <option value="Under Observation">Under Observation</option>
              <option value="Recovered">Recovered</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Phone *
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Visit Date
            </label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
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
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b0f19] outline-none focus:border-[#0b0f19]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-[#0b0f19] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Register Patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
