export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  joinedDate: string;
  isActive: boolean;
  avatar?: string;
}

export interface Criterion {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  weight: number; // Percentage 0-100
  isActive: boolean;
}

export interface Evaluation {
  id: string;
  employeeId: string;
  date: string; // ISO Date string YYYY-MM-DD
  scores: Record<string, number>; // criterionId -> score (0-10)
  totalScore: number; // Calculated weighted score (0-100)
  notes: string;
  timestamp: number;
}

export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';

export interface AppState {
  employees: Employee[];
  criteria: Criterion[];
  evaluations: Evaluation[];
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}