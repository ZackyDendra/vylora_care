export type ActivityType =
  | 'setup_medication'
  | 'taken_medication'
  | 'urinary_log';

export interface RecordedActivity {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string;
}

const STORAGE_KEY = 'vylora_recorded_activities_v1';
export const ACTIVITY_EVENT_NAME = 'vylora:activity-recorded';

export function getRecordedActivities(): RecordedActivity[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordActivity(
  entry: Omit<RecordedActivity, 'id' | 'timestamp'>
): RecordedActivity | null {
  if (typeof window === 'undefined') return null;

  const newItem: RecordedActivity = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  try {
    const current = getRecordedActivities();
    const updated = [newItem, ...current].slice(0, 50);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(ACTIVITY_EVENT_NAME, { detail: newItem }));
  } catch {
    // Abaikan jika storage penuh atau diblokir
  }

  return newItem;
}