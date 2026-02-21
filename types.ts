
export enum UserRole {
  ADMIN = 'ADMIN',
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR'
}

export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  EMERGENCY = 'Emergency',
  FOLLOWUP = 'Follow-up'
}

export interface Hospital {
  id: string;
  name: string;
  location: {
    city: string;
    state: string;
    address: string;
  };
  departments: string[];
  capacity: number;
  emergencySupport: boolean;
  workingHours: string;
  doctorIds: string[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  specialization?: string; // For doctors
  hospitalAffiliation?: string; // For doctors
  bloodGroup?: string;
  age?: number;
  rating?: number; // 0-5
  isTopRated?: boolean; // Managed by Admin
  
  // New Doctor Registry Fields
  status?: 'Active' | 'On Leave' | 'Suspended';
  totalConsultations?: number;
  licenseVerified?: boolean;
  availableSlots?: string[];
  consultationTypes?: ('Online' | 'In-person')[];
  performance?: {
    avgResponseTime: string;
    avgConsultationDuration: string;
    patientSatisfaction: number;
    highSeverityHandling: number;
  };
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  category: 'Prescription' | 'Lab Report' | 'Scan Report' | 'Discharge Summary' | 'Other';
  uploadDate: string;
  notes?: string;
  fileUrl?: string; // Mocked for UI
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization?: string;
  hospitalName: string;
  mode: 'Online' | 'In-person';
  date: string;
  time: string;
  symptoms: string;
  severity: Severity;
  status: 'pending' | 'waiting' | 'confirmed' | 'completed' | 'cancelled' | 'in-progress' | 'no-show' | 'rescheduled';
  messages?: ChatMessage[];
  sharedRecordIds?: string[];
  aiInsights: {
    reasoning: string;
    suggestions: string[];
    immediateActions: string;
  };
  clinicalNotes?: string;
  prescriptions?: string[];
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
}
