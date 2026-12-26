import { ComponentKey } from '../data/activities';

export type TabKey = 'home' | 'a' | 'p' | 'r' | 'e' | 't';
export type ThemeMode = 'light' | 'dark';
export type FontScale = 100 | 115 | 130;

export type ObservationLevel = 1 | 2 | 3;

export interface AccessibilityPrefs {
  theme: ThemeMode;
  highContrast: boolean;
  fontScale: FontScale;
  extraSpacing: boolean;
  reduceMotion: boolean;
}

export interface Classroom {
  id: number;
  name: string;
  students: string[];
  goalPercent: number; // % de alunos com autonomia
  plannedLessons: number; // aulas previstas por componente
}

export interface LessonRecord {
  uid: string;
  activityId: number;
  component: ComponentKey;
  title: string;
  date: string; // YYYY-MM-DD
  classId: number;
  className: string;
  rating: string; // "Funcionou bem" | "Funcionou com ajustes" | "Preciso repensar" | ""
  notes: string;
  quickCheck: 0 | 1 | 2 | 3; // 3 quase todos, 2 metade, 1 poucos
  observations: Record<string, ObservationLevel>;
}

export interface ToastMessage {
  id: number;
  text: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export function computeSuggestedStep(record: LessonRecord): 0 | 1 | 2 | 3 {
  if (record.quickCheck) return record.quickCheck;
  const vals = Object.values(record.observations);
  if (vals.length < 3) return 0;
  const counts = { 1: 0, 2: 0, 3: 0 };
  for (const v of vals) {
    if (v === 1 || v === 2 || v === 3) counts[v] += 1;
  }
  if (counts[3] >= counts[2] && counts[3] >= counts[1]) return 3;
  if (counts[2] >= counts[1]) return 2;
  return 1;
}

export function escapeCSV(value: string | number): string {
  const s = String(value ?? '');
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  if (/[;"\n\r,]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
