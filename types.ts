export enum RegistrationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface ParticipantDetails {
  name: string;
  phone: string;
  email: string;
}

export interface StudentRegistration {
  teamName: any;
  id: string;
  teamCode: string;
  collegeName: string;
  participatingIn: string;
  participant1: ParticipantDetails;
  participant2: ParticipantDetails;
  imageUrl: string | null; // Payment screenshot
  paymentReference: string; // UPI Transaction ID
  status: RegistrationStatus;
  submittedAt: number;
}

export type ViewState = 'LANDING' | 'STUDENT_LOGIN' | 'STUDENT_REGISTER' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD';

export interface AdminStats {
  total: number;
  approved: number;
  rejected: number;
  pending: number;
}