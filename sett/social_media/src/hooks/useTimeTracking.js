import { useEffect } from 'react';

// LocalStorage keys
const STORAGE_KEY = 'timeTracking';
const SESSION_KEY = 'sessionStartTime';

function getWeekStart(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay()); // Sunday as week start
  return d.toDateString();
}

function loadTracking() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { totalSeconds: 0, dailyStats: {}, weeklyStats: {}, sessionCount: 0, sessions: [] };
    const parsed = JSON.parse(raw);
    return {
      totalSeconds: parsed.totalSeconds || 0,
      dailyStats: parsed.dailyStats || {},
      weeklyStats: parsed.weeklyStats || {},
      sessionCount: parsed.sessionCount || 0,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { totalSeconds: 0, dailyStats: {}, weeklyStats: {}, sessionCount: 0, sessions: [] };
  }
}

function saveTracking(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

function getSessionStart() {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? parseInt(raw, 10) : null;
}

function setSessionStart(ms) {
  localStorage.setItem(SESSION_KEY, String(ms));
}

function clearSessionStart() {
  localStorage.removeItem(SESSION_KEY);
}

export function useTimeTracking() {
  useEffect(() => {
    // Start session if none exists and page is visible
    const maybeStartSession = () => {
      if (document.visibilityState === 'visible' && !getSessionStart()) {
        const now = Date.now();
        setSessionStart(now);
        // Increment session count immediately upon arrival
        const data = loadTracking();
        data.sessionCount = (data.sessionCount || 0) + 1;
        // Optionally keep last N sessions metadata with open time only (endTime added on stop)
        data.sessions.push({ startTime: now, endTime: null, duration: 0, date: new Date(now).toDateString() });
        if (data.sessions.length > 50) data.sessions = data.sessions.slice(-50);
        saveTracking(data);
      }
    };

    const stopSession = () => {
      const start = getSessionStart();
      if (!start) return;
      const now = Date.now();
      const seconds = Math.max(0, Math.floor((now - start) / 1000));

      const todayKey = new Date().toDateString();
      const weekKey = getWeekStart(new Date());
      const data = loadTracking();
      data.totalSeconds = (data.totalSeconds || 0) + seconds;
      data.dailyStats[todayKey] = (data.dailyStats[todayKey] || 0) + seconds;
      data.weeklyStats[weekKey] = (data.weeklyStats[weekKey] || 0) + seconds;

      // Close the last open session record if any
      if (Array.isArray(data.sessions) && data.sessions.length > 0) {
        const last = data.sessions[data.sessions.length - 1];
        if (!last.endTime) {
          last.endTime = now;
          last.duration = seconds;
        }
      }

      saveTracking(data);
      clearSessionStart();
    };

    // Start as soon as mounted
    maybeStartSession();

    // Handle visibility changes (pause when hidden, resume when visible)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // finalize current session chunk
        stopSession();
      } else if (document.visibilityState === 'visible') {
        maybeStartSession();
      }
    };

    // Persist on unload
    const onBeforeUnload = () => {
      stopSession();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('pagehide', onBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('pagehide', onBeforeUnload);
      // Also stop session on unmount to be safe
      stopSession();
    };
  }, []);
}


