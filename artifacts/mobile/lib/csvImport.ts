import { CompletedSet, WorkoutExercise, WorkoutSession } from './types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

/* ─── CSV parsing (RFC4180-ish: quoted fields, embedded commas, escaped quotes) ─── */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const len = text.length;

  while (i < len) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += char; i++; continue;
    } else {
      if (char === '"') { inQuotes = true; i++; continue; }
      if (char === ',') { row.push(field); field = ''; i++; continue; }
      if (char === '\r') { i++; continue; }
      if (char === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      field += char; i++; continue;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

/* ─── Date parsing: "9 Jun 2026, 13:27" ─── */
const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseHevyDate(s: string): Date {
  const [datePart, timePart] = s.split(',').map(p => p.trim());
  const [day, monStr, year] = datePart.split(' ');
  const [hour, minute] = (timePart ?? '0:0').split(':').map(Number);
  const month = MONTHS[monStr] ?? 0;
  return new Date(Number(year), month, Number(day), hour || 0, minute || 0);
}

/* ─── Fuzzy exercise-name matching ─── */
function normalizeTokens(name: string): Set<string> {
  const cleaned = name
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return new Set(cleaned.split(' ').filter(Boolean));
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  let intersection = 0;
  for (const t of a) if (b.has(t)) intersection++;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersection / union;
}

const MATCH_THRESHOLD = 0.5;

function resolveExerciseName(rawName: string, canonicalNames: string[], cache: Map<string, string>): string {
  const key = rawName.trim().toLowerCase();
  const cached = cache.get(key);
  if (cached) return cached;

  const rawTokens = normalizeTokens(rawName);
  let best: { name: string; score: number } | null = null;
  for (const canonical of canonicalNames) {
    const score = jaccardSimilarity(rawTokens, normalizeTokens(canonical));
    if (score >= MATCH_THRESHOLD && (!best || score > best.score)) {
      best = { name: canonical, score };
    }
  }

  const resolved = best ? best.name : rawName.trim();
  cache.set(key, resolved);
  if (!best) canonicalNames.push(resolved);
  return resolved;
}

function mostCommon(values: number[]): number {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best = values[0];
  let bestCount = 0;
  for (const [v, c] of counts) {
    if (c > bestCount) { best = v; bestCount = c; }
  }
  return best;
}

export interface CsvImportResult {
  sessions: WorkoutSession[];
  newExerciseNames: string[];
}

/**
 * Converts a Hevy-style workout export CSV into this app's WorkoutSession[] shape.
 * Exercise names are fuzzy-matched (token overlap) against `existingExerciseNames`;
 * anything below the match threshold is treated as a new exercise.
 */
export function convertHevyCsvToSessions(csvText: string, existingExerciseNames: string[]): CsvImportResult {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return { sessions: [], newExerciseNames: [] };

  const header = rows[0].map(h => h.trim());
  const idx = (name: string) => header.indexOf(name);
  const iTitle = idx('title');
  const iStart = idx('start_time');
  const iEnd = idx('end_time');
  const iExercise = idx('exercise_title');
  const iSetIndex = idx('set_index');
  const iWeight = idx('weight_kg');
  const iReps = idx('reps');
  const iRpe = idx('rpe');
  const iExNotes = idx('exercise_notes');

  const canonicalNames = [...existingExerciseNames];
  const originalCount = canonicalNames.length;
  const nameCache = new Map<string, string>();

  const sessions: WorkoutSession[] = [];
  let currentSession: WorkoutSession | null = null;
  let currentSessionKey = '';
  let currentExercise: WorkoutExercise | null = null;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row[iTitle] || !row[iStart]) continue;

    const title = row[iTitle];
    const startStr = row[iStart];
    const endStr = row[iEnd];
    const sessionKey = `${title}__${startStr}`;

    if (sessionKey !== currentSessionKey) {
      const startDate = parseHevyDate(startStr);
      const endDate = parseHevyDate(endStr);
      currentSession = {
        id: uid(),
        name: title,
        date: startDate.toISOString().split('T')[0],
        startTime: startDate.getTime(),
        endTime: endDate.getTime(),
        exercises: [],
        totalVolume: 0,
        totalSets: 0,
        durationMinutes: Math.max(0, Math.round((endDate.getTime() - startDate.getTime()) / 60000)),
      };
      sessions.push(currentSession);
      currentSessionKey = sessionKey;
      currentExercise = null;
    }

    const rawExerciseName = row[iExercise];
    const setIndex = row[iSetIndex];

    if (!currentExercise || setIndex === '0') {
      const resolvedName = resolveExerciseName(rawExerciseName, canonicalNames, nameCache);
      currentExercise = {
        id: uid(),
        name: resolvedName,
        targetSets: 0,
        targetReps: '',
        sets: [],
        notes: row[iExNotes] || '',
      };
      currentSession!.exercises.push(currentExercise);
    }

    const weightRaw = row[iWeight] ? parseFloat(row[iWeight]) : NaN;
    const repsRaw = row[iReps] ? parseInt(row[iReps], 10) : 0;
    const rpeRaw = row[iRpe] ? parseFloat(row[iRpe]) : NaN;

    const set: CompletedSet = {
      id: uid(),
      weight: isNaN(weightRaw) ? null : weightRaw,
      reps: isNaN(repsRaw) ? 0 : repsRaw,
      rpe: isNaN(rpeRaw) ? undefined : rpeRaw,
      completed: true,
    };
    currentExercise.sets.push(set);
    currentExercise.targetSets = currentExercise.sets.length;
  }

  for (const session of sessions) {
    let totalVolume = 0;
    let totalSets = 0;
    for (const ex of session.exercises) {
      const repsValues = ex.sets.map(s => s.reps).filter(r => r > 0);
      ex.targetReps = repsValues.length > 0 ? String(mostCommon(repsValues)) : '';
      for (const s of ex.sets) {
        totalSets++;
        totalVolume += (s.weight ?? 0) * s.reps;
      }
    }
    session.totalSets = totalSets;
    session.totalVolume = Math.round(totalVolume);
  }

  const newExerciseNames = canonicalNames.slice(originalCount);
  return { sessions, newExerciseNames };
}
