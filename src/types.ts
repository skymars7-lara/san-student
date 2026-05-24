export type PointType = 'praise' | 'help' | 'development';

export interface Student {
  id: string;
  name: string;
  number: number; // 번호
  avatar: string; // Emoji representing the student
  notes?: string;
  praisePoints: number;
  helpPoints: number;
  developmentPoints: number;
}

export interface PointLog {
  id: string;
  studentId: string;
  studentName: string;
  type: PointType;
  amount: number;
  category: string;
  reason: string;
  timestamp: string; // ISO string
}

export interface PresetReason {
  id: string;
  type: PointType;
  category: string;
  text: string;
  defaultAmount: number;
}

export interface ClassStats {
  totalPraise: number;
  totalHelp: number;
  totalDevelopment: number;
  averagePoints: number;
  highestPraiseStudent: Student | null;
  highestHelpStudent: Student | null;
  highestDevelopmentStudent: Student | null;
}
