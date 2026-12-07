export interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
}

export interface TranscriptEntry {
  speaker: string;
  timestamp: string;
  text: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: string;
  sourceType: 'mic' | 'audio' | 'text' | 'sample';
  language: string;
  executiveSummary: string;
  participants: string[];
  keyTopics: string[];
  keyDecisions: string[];
  actionItems: ActionItem[];
  transcript: TranscriptEntry[];
  rawContent?: string;
  createdAt: number;
}

export type ThemeMode = 'indigo' | 'midnight' | 'emerald' | 'rose' | 'slate' | 'custom';

export type SupportedLanguage = 
  | 'English'
  | 'Urdu'
  | 'Arabic'
  | 'Spanish'
  | 'French'
  | 'German'
  | 'Hindi'
  | 'Chinese';
