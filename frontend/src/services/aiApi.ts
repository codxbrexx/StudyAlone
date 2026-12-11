import api from './api';
import { appStorage } from './storage/storageAdapter';

export interface AiInsightsResponse {
  insights: string[];
  recommendations: string[];
  summary: string;
  prepAdvice?: string;
  productivityScore: number;
  examReadinessScore?: number;
  burnoutRisk?: string;
  scoreBreakdown: {
    consistency: { score: number; weight: number; streak: number };
    completion: { score: number; weight: number };
    focusQuality: { score: number; weight: number; avgMin: number; targetMin: number };
    timeManagement: { score: number; weight: number; peakHours: number[] };
  };
  stats: {
    focus: {
      totalSessions: number;
      totalMinutes: number;
      avgDurationMin: number;
      completionRate: number;
      weeklyMinutes: number;
    };
    patterns: {
      peakHours: number[];
      breakFrequency: number;
      currentStreak: number;
      moodDistribution: Record<string, number>;
    };
    tasks: {
      total: number;
      completed: number;
      completionRate: number;
    };
  };
  generatedAt: string;
  fromCache: boolean;
}

export interface StudySubject {
  name: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface StudyProfile {
  stream: string | null;
  customStreamName: string;
  subjects: StudySubject[];
  examDate: string | null;
  weeklyGoalHours: number;
  availableHoursPerDay: number;
}

export interface DailySubject {
  name: string;
  hours: number;
  activity: string;
}

export interface DailyPlan {
  day: string;
  subjects: DailySubject[];
}

export interface WeekPlan {
  weekNumber: number;
  startDate: string;
  endDate: string;
  theme: string;
  dailyPlans: DailyPlan[];
}

export interface StudyPlanResponse {
  plan: {
    _id: string;
    weeks: WeekPlan[];
    examDate: string;
    totalWeeks: number;
    stream: string;
    subjects: string[];
    generatedAt: string;
  } | null;
  fromCache?: boolean;
  error?: string;
}

export interface Recommendation {
  id?: string;
  type: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
}

export interface RecommendationsResponse {
  recommendations: Recommendation[];
}

export interface AdaptiveTimerSuggestion {
  hasEnoughData: boolean;
  message?: string;
  suggestedFocusDuration?: number;
  suggestedShortBreak?: number;
  suggestedLongBreak?: number;
  confidence?: 'low' | 'medium' | 'high';
}

// ── AI Insights ─────────────────────────────────────────────────
export async function fetchInsights(force = false): Promise<AiInsightsResponse> {
  const { data } = await api.get(force ? '/ai/insights?refresh=true' : '/ai/insights');
  return data;
}

export async function fetchAnalyticsSummary(days = 30) {
  const { data } = await api.get(`/ai/summary?days=${days}`);
  return data;
}

// ── Study Profile ───────────────────────────────────────────────
export async function fetchStudyProfile(): Promise<{ studyProfile: StudyProfile }> {
  const { data } = await api.get('/ai/study-profile');
  return data;
}

export async function updateStudyProfile(profile: Partial<StudyProfile>): Promise<{ studyProfile: StudyProfile }> {
  const { data } = await api.put('/ai/study-profile', profile);
  return data;
}

// ── Study Plan ──────────────────────────────────────────────────
export async function fetchStudyPlan(): Promise<StudyPlanResponse> {
  const { data } = await api.get('/ai/study-plan');
  return data;
}

export async function regenerateStudyPlan(): Promise<StudyPlanResponse> {
  const { data } = await api.post('/ai/study-plan');
  return data;
}

// ── Recommendations ──────────────────────────────────────────────
export async function fetchRecommendations(): Promise<RecommendationsResponse> {
  const { data } = await api.get('/ai/recommendations');
  return data;
}

// ── Adaptive Timer ──────────────────────────────────────────────
export async function fetchAdaptiveTimer(): Promise<AdaptiveTimerSuggestion> {
  const { data } = await api.get('/ai/adaptive-timer');
  return data;
}

// ── RAG Study Assistant ─────────────────────────────────────────
export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/ai/documents', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
}

export async function fetchDocuments() {
  const { data } = await api.get('/ai/documents');
  return data;
}

export async function deleteDocument(documentId: string) {
  const { data } = await api.delete(`/ai/documents/${documentId}`);
  return data;
}

export async function queryRag(query: string) {
  const { data } = await api.post('/ai/rag/query', { query });
  return data;
}

export interface StudySynthesisCoreConcept {
  term: string;
  explanation: string;
}

export interface StudySynthesisPomodoroBlock {
  title: string;
  durationMinutes: number;
  focusGoal: string;
}

export interface StudySynthesisData {
  title: string;
  executiveSummary: string;
  coreConcepts: StudySynthesisCoreConcept[];
  keyFormulasOrRules: string[];
  feynmanPrompts: string[];
  pomodoroBreakdown: StudySynthesisPomodoroBlock[];
}

export interface StudySynthesisResponse {
  synthesis?: StudySynthesisData;
  error?: string;
}

export async function generateStudySynthesis(topic?: string): Promise<StudySynthesisResponse> {
  const { data } = await api.post('/ai/rag/synthesize', { topic });
  return data;
}

export async function sendStudyChat(message: string, history: any[] = []) {
  const { data } = await api.post('/ai/chat', { message, history });
  return data;
}

export type ChatTurn = { role: 'user' | 'assistant'; text: string };

/**
 * Streams the coach's reply from POST /ai/chat/stream (Server-Sent Events),
 * calling onDelta for each text chunk. Uses fetch because axios cannot read a
 * response body incrementally in the browser.
 *
 * Errors mirror axios' shape (`err.response.status` / `err.response.data`) so
 * callers can handle both paths the same way.
 */
export async function streamStudyChat(
  message: string,
  history: ChatTurn[],
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'text/event-stream' };
  const token = appStorage.getItem<string>('auth_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${api.defaults.baseURL}/ai/chat/stream`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ message, history }),
    signal,
  });

  if (!response.ok || !response.body) {
    const data = await response.json().catch(() => ({}));
    throw Object.assign(new Error(data?.message || `Request failed (${response.status})`), {
      response: { status: response.status, data },
    });
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) throw new Error('The reply was interrupted. Please try again.');
      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line.
      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const event = /^event: (.+)$/m.exec(frame)?.[1] ?? 'message';
        const rawData = /^data: (.*)$/m.exec(frame)?.[1];
        const data = rawData ? JSON.parse(rawData) : {};
        if (event === 'done') return;
        if (event === 'error') throw new Error(data.message || 'The reply was interrupted.');
        if (typeof data.delta === 'string') onDelta(data.delta);
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export interface WeeklyDigestResponse {
  weeklyFocusHours: number;
  sessionsCompleted: number;
  streakDays: number;
  productivityScore: number;
  examReadinessScore: number;
  burnoutRisk: 'low' | 'moderate' | 'high';
  headline: string;
  keyHighlights: string[];
  nextWeekAction: string;
  generatedAt: string;
}

export async function fetchWeeklyDigest(): Promise<WeeklyDigestResponse> {
  const { data } = await api.get('/ai/weekly-digest');
  return data;
}

