
import { User, Appointment, Message, UserRole, ChatMessage, MedicalRecord } from '../types';
import { MOCK_APPOINTMENTS, MOCK_DOCTORS } from '../constants';

const USERS_KEY = 'priorcare_users';
const APPOINTMENTS_KEY = 'priorcare_appointments';
const CURRENT_USER_KEY = 'priorcare_session';
const RECORDS_KEY = 'priorcare_medical_records';

export const storageService = {
  // User Management
  saveUser: (user: User) => {
    const users = storageService.getUsers();
    const existingIndex = users.findIndex(u => u.email === user.email);
    if (existingIndex > -1) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    const storedUsers = data ? JSON.parse(data) : [];
    if (storedUsers.length === 0) return [...MOCK_DOCTORS];
    return storedUsers;
  },

  getDoctors: (): User[] => {
    return storageService.getUsers().filter(u => u.role === UserRole.DOCTOR);
  },

  updateDoctorStatus: (doctorId: string, isTopRated: boolean) => {
    const users = storageService.getUsers();
    const index = users.findIndex(u => u.id === doctorId);
    if (index > -1) {
      users[index].isTopRated = isTopRated;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  findUserByEmail: (email: string): User | undefined => {
    return storageService.getUsers().find(u => u.email === email);
  },

  // Session Management
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  // Appointment & Chat Management
  getAppointments: (): Appointment[] => {
    const data = localStorage.getItem(APPOINTMENTS_KEY);
    const apps = data ? JSON.parse(data) : MOCK_APPOINTMENTS;
    return apps.map((a: Appointment) => {
      if (!a.doctorSpecialization) {
        const doc = MOCK_DOCTORS.find(d => d.id === a.doctorId);
        return { ...a, doctorSpecialization: doc?.specialization };
      }
      return a;
    });
  },

  saveAppointment: (app: Appointment) => {
    const apps = storageService.getAppointments();
    apps.unshift(app);
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
  },

  updateAppointment: (updatedApp: Appointment) => {
    const apps = storageService.getAppointments();
    const index = apps.findIndex(a => a.id === updatedApp.id);
    if (index > -1) {
      apps[index] = updatedApp;
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
    }
  },

  saveChatMessage: (appointmentId: string, message: ChatMessage) => {
    const apps = storageService.getAppointments();
    const index = apps.findIndex(a => a.id === appointmentId);
    if (index > -1) {
      if (!apps[index].messages) apps[index].messages = [];
      apps[index].messages!.push(message);
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
    }
  },

  updateAppointmentStatus: (id: string, status: Appointment['status']) => {
    const apps = storageService.getAppointments();
    const index = apps.findIndex(a => a.id === id);
    if (index > -1) {
      apps[index].status = status;
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apps));
    }
  },

  // Medical Records Management
  getMedicalRecords: (patientId: string): MedicalRecord[] => {
    const data = localStorage.getItem(RECORDS_KEY);
    const allRecords: MedicalRecord[] = data ? JSON.parse(data) : [];
    return allRecords.filter(r => r.patientId === patientId);
  },

  saveMedicalRecord: (record: MedicalRecord) => {
    const data = localStorage.getItem(RECORDS_KEY);
    const allRecords: MedicalRecord[] = data ? JSON.parse(data) : [];
    allRecords.unshift(record);
    localStorage.setItem(RECORDS_KEY, JSON.stringify(allRecords));
  },

  deleteMedicalRecord: (id: string) => {
    const data = localStorage.getItem(RECORDS_KEY);
    const allRecords: MedicalRecord[] = data ? JSON.parse(data) : [];
    const filtered = allRecords.filter(r => r.id !== id);
    localStorage.setItem(RECORDS_KEY, JSON.stringify(filtered));
  }
};
