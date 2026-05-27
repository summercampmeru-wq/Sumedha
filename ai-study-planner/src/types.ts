export type ImportanceLevel = "high" | "medium" | "low";
export type StudentLevel = "weak" | "average" | "strong";

export interface Exam {
  id: string;
  subject: string;
  examDate: string;
  targetGrade: string;
  importance: ImportanceLevel;
  currentLevel: StudentLevel;
}

export interface StudySession {
  id: string; // generated client-side for completion toggling
  timeSlot: string;
  subject: string;
  topic: string;
  technique: string;
  duration: number;
  completed?: boolean;
}

export interface DailySchedule {
  day: string;
  focusTimeTotal: number;
  sessions: StudySession[];
}

export interface StudyPlan {
  overview: string;
  dailySchedules: DailySchedule[];
  tips: string[];
}

export interface Preferences {
  dailyAvailableHours: number;
  sessionDuration: number; // e.g. 25m or 45m
  studyStartTime: string; // e.g. "16:00"
  techniqueStyle: "standard" | "pomodoro" | "deepwork";
}
