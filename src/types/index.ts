export type PatientGender = 'Male' | 'Female' | 'Other';
export type PatientStatus = 'Active' | 'Under Observation' | 'Recovered' | 'Critical';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorSummary {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
}

export interface Patient {
  _id: string;
  doctorId: string | DoctorSummary;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: string;
  status: PatientStatus;
  visitDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardAnalytics {
  range: {
    startDate: string;
    endDate: string;
    days: number;
  };
  summary: {
    totalDoctors: number;
    totalPatients: number;
    avgPatientsPerDoctor: number;
    activeCases: number;
    criticalCases: number;
    recoveredCases: number;
  };
  patientsPerDoctor: Array<{
    doctorId: string;
    name: string;
    specialization: string;
    hospital: string;
    patientCount: number;
  }>;
  dateStats: Array<{
    date: string;
    label: string;
    patients: number;
    doctors: number;
  }>;
  conditionBreakdown: Array<{
    condition: string;
    count: number;
  }>;
  specializationBreakdown: Array<{
    specialization: string;
    count: number;
  }>;
}
