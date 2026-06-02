import axios from 'axios';

// In development, Vite proxy handles /api -> localhost:8000
// In production, set VITE_API_URL to the backend URL
const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Create a new screening session.
 */
export async function createSession(language = 'en', latitude = null, longitude = null) {
  const { data } = await api.post('/api/session', {
    language,
    latitude,
    longitude,
  });
  return data;
}

/**
 * Get all screening questions in specified language.
 */
export async function getQuestions(lang = 'en') {
  const { data } = await api.get(`/api/questions/${lang}`);
  return data;
}

/**
 * Submit assessment answers and get risk analysis + AI summary.
 */
export async function submitAssessment(sessionId, answers, language = 'en') {
  const { data } = await api.post('/api/assess', {
    session_id: sessionId,
    answers,
    language,
  });
  return data;
}

/**
 * Get assessment history for dashboard.
 */
export async function getHistory() {
  const { data } = await api.get('/api/history');
  return data;
}

/**
 * Get session-specific history.
 */
export async function getSessionHistory(sessionId) {
  const { data } = await api.get(`/api/history/${sessionId}`);
  return data;
}

/**
 * Find nearby mental health professionals.
 */
export async function findNearby(latitude, longitude, locationName = null, radiusKm = 10) {
  const { data } = await api.post('/api/nearby', {
    latitude,
    longitude,
    location_name: locationName,
    radius_km: radiusKm,
  });
  return data;
}

/**
 * Check text for crisis indicators.
 */
export async function checkCrisis(text, language = 'en') {
  const { data } = await api.post('/api/crisis-check', {
    text,
    language,
  });
  return data;
}

export default api;
