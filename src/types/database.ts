export type ResearchStatus = 'to_research' | 'in_progress' | 'mastered';
export type BookStatus = 'not_started' | 'reading' | 'completed';

export interface Subject {
  id: string;
  name: string;
  total_readings: number;
  completed_readings: number;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface ResearchTopic {
  id: string;
  title: string;
  description: string | null;
  notes: string | null;
  status: ResearchStatus;
  learned_content: string | null;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  title: string;
  cover_image: string | null;
  deadline: string | null;
  status: BookStatus;
  notes: string | null;
  current_page: number;
  total_pages: number;
  subject_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  completed: boolean;
  priority: number;
  subject_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudySession {
  id: string;
  subject_id: string | null;
  book_id: string | null;
  research_topic_id: string | null;
  duration_minutes: number;
  session_type: string;
  notes: string | null;
  created_at: string;
}

export interface EnglishLog {
  id: string;
  log_type: 'speaking' | 'reading';
  topic: string;
  duration_minutes: number;
  notes: string | null;
  article_title: string | null;
  created_at: string;
}

export interface DailyPlan {
  id: string;
  plan_date: string;
  schedule: ScheduleItem[];
  created_at: string;
  updated_at: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  type: 'task' | 'book' | 'english' | 'research';
  id?: string;
  duration: number;
}
