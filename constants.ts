
import { UserRole, Severity, User, Appointment, Hospital } from './types';

export const MEDICAL_DOMAINS = [
  'General Medicine',
  'Cardiology',
  'Neurology',
  'ENT',
  'Orthopedics',
  'Dermatology',
  'Pediatrics',
  'Gastroenterology'
];

export const HOSPITALS: Hospital[] = [
  {
    id: 'h1',
    name: 'General Health Central',
    location: { city: 'San Francisco', state: 'CA', address: '100 Health St' },
    departments: ['General Medicine', 'Neurology', 'Pediatrics'],
    capacity: 150,
    emergencySupport: true,
    workingHours: '24/7',
    doctorIds: ['d3']
  },
  {
    id: 'h2',
    name: 'City Heart Institute',
    location: { city: 'San Francisco', state: 'CA', address: '500 Cardiac Way' },
    departments: ['Cardiology', 'General Medicine'],
    capacity: 80,
    emergencySupport: true,
    workingHours: '08:00 AM - 10:00 PM',
    doctorIds: ['d1']
  },
  {
    id: 'h3',
    name: 'NeuroCare Specialty',
    location: { city: 'Oakland', state: 'CA', address: '22 Brain Ave' },
    departments: ['Neurology', 'Gastroenterology'],
    capacity: 60,
    emergencySupport: false,
    workingHours: '09:00 AM - 06:00 PM',
    doctorIds: ['d2']
  },
  {
    id: 'h4',
    name: 'Primary Wellness Hub',
    location: { city: 'Palo Alto', state: 'CA', address: '3 Wellness Rd' },
    departments: ['General Medicine', 'ENT', 'Dermatology'],
    capacity: 120,
    emergencySupport: true,
    workingHours: '24/7',
    doctorIds: []
  },
  {
    id: 'h5',
    name: 'DermCare Center',
    location: { city: 'San Jose', state: 'CA', address: '88 Skin Blvd' },
    departments: ['Dermatology'],
    capacity: 40,
    emergencySupport: false,
    workingHours: '09:00 AM - 05:00 PM',
    doctorIds: ['d4']
  }
];

export const MOCK_DOCTORS: User[] = [
  { 
    id: 'd1', 
    name: 'Dr. Sarah Wilson', 
    role: UserRole.DOCTOR, 
    specialization: 'Cardiology', 
    hospitalAffiliation: 'City Heart Institute',
    email: 'sarah@priorcare.com', 
    avatar: 'https://picsum.photos/seed/doc1/100/100', 
    rating: 4.9, 
    isTopRated: false,
    status: 'Active',
    totalConsultations: 1240,
    licenseVerified: true,
    consultationTypes: ['Online', 'In-person'],
    availableSlots: ['09:00 AM', '11:00 AM', '02:00 PM'],
    performance: {
      avgResponseTime: '12m',
      avgConsultationDuration: '22m',
      patientSatisfaction: 4.9,
      highSeverityHandling: 94
    }
  },
  { 
    id: 'd2', 
    name: 'Dr. James Miller', 
    role: UserRole.DOCTOR, 
    specialization: 'Neurology', 
    hospitalAffiliation: 'NeuroCare Specialty',
    email: 'james@priorcare.com', 
    avatar: 'https://picsum.photos/seed/doc2/100/100', 
    rating: 4.8, 
    isTopRated: false,
    status: 'Active',
    totalConsultations: 850,
    licenseVerified: true,
    consultationTypes: ['Online'],
    availableSlots: ['10:00 AM', '03:00 PM'],
    performance: {
      avgResponseTime: '15m',
      avgConsultationDuration: '28m',
      patientSatisfaction: 4.7,
      highSeverityHandling: 89
    }
  },
  { 
    id: 'd3', 
    name: 'Dr. Elena Rodriguez', 
    role: UserRole.DOCTOR, 
    specialization: 'General Medicine', 
    hospitalAffiliation: 'General Health Central',
    email: 'elena@priorcare.com', 
    avatar: 'https://picsum.photos/seed/doc3/100/100', 
    rating: 4.7, 
    isTopRated: false,
    status: 'On Leave',
    totalConsultations: 2100,
    licenseVerified: true,
    consultationTypes: ['In-person'],
    availableSlots: [],
    performance: {
      avgResponseTime: '22m',
      avgConsultationDuration: '18m',
      patientSatisfaction: 4.6,
      highSeverityHandling: 82
    }
  },
  { 
    id: 'd4', 
    name: 'Dr. Marcus Chen', 
    role: UserRole.DOCTOR, 
    specialization: 'Dermatology', 
    hospitalAffiliation: 'DermCare Center',
    email: 'marcus@priorcare.com', 
    avatar: 'https://picsum.photos/seed/doc4/100/100', 
    rating: 4.9, 
    isTopRated: false,
    status: 'Active',
    totalConsultations: 620,
    licenseVerified: true,
    consultationTypes: ['Online', 'In-person'],
    availableSlots: ['08:00 AM', '12:00 PM', '04:00 PM'],
    performance: {
      avgResponseTime: '8m',
      avgConsultationDuration: '15m',
      patientSatisfaction: 5.0,
      highSeverityHandling: 97
    }
  },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    patientId: 'p1',
    patientName: 'John Doe',
    doctorId: 'd1',
    doctorName: 'Dr. Sarah Wilson',
    hospitalName: 'City Heart Institute',
    mode: 'In-person',
    date: '2024-05-20',
    time: '10:00 AM',
    symptoms: 'Mild chest tightness and fatigue for two days.',
    severity: Severity.HIGH,
    status: 'pending',
    aiInsights: {
      reasoning: 'Symptoms of chest tightness in an adult patient warrant urgent cardiovascular screening.',
      suggestions: ['Avoid heavy exertion', 'Monitor heart rate', 'Prepare current medication list'],
      immediateActions: 'Seek immediate attention if tightness increases or pain radiates to jaw/arm.'
    }
  },
  {
    id: 'a2',
    patientId: 'p2',
    patientName: 'Jane Smith',
    doctorId: 'd2',
    doctorName: 'Dr. James Miller',
    hospitalName: 'NeuroCare Specialty',
    mode: 'Online',
    date: '2024-05-21',
    time: '02:30 PM',
    symptoms: 'Recurring headaches, slightly blurred vision.',
    severity: Severity.MEDIUM,
    status: 'pending',
    aiInsights: {
      reasoning: 'Potential neurological migraine or vision-related strain.',
      suggestions: ['Reduce screen time', 'Keep a headache diary', 'Check blood pressure'],
      immediateActions: 'Take over-the-counter pain relief if safe.'
    }
  }
];
