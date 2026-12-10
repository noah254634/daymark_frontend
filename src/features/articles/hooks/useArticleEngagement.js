import { useEffect, useState } from 'react';
import { articleApi } from '../services/articleApi';
import { getActiveMilliseconds } from '../utils/activeReadTime';

const HEARTBEAT_MS = 15_000;
const MAX_ACTIVE_SECONDS = 6 * 60 * 60;

function createSessionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();

  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function useArticleEngagement(articleId, onMetrics) {
  const [sessionId] = useState(createSessionId);

  useEffect(() => {
    if (!articleId) return undefined;

    let activeSeconds = 0;
    let lastTickAt = performance.now();
    let lastActivityAt = document.visibilityState === 'visible' ? lastTickAt : 0;
    let lastActivitySignalAt = 0;
    let isVisible = document.visibilityState === 'visible';
    let lastAcknowledgedSeconds = -1;
    let lastAttemptAt = 0;
    let requestInFlight = false;
    let queuedSeconds = null;
    let hasReportedError = false;

    const accrue = () => {
      const now = performance.now();
      activeSeconds = Math.min(
        MAX_ACTIVE_SECONDS,
        activeSeconds + getActiveMilliseconds(lastTickAt, now, lastActivityAt, isVisible) / 1000
      );
      lastTickAt = now;
    };

    const send = (seconds = Math.floor(activeSeconds), force = false) => {
      if (!force && seconds <= lastAcknowledgedSeconds) return;
      if (requestInFlight) {
        queuedSeconds = Math.max(queuedSeconds ?? 0, seconds);
        return;
      }

      const now = performance.now();
      if (!force && now - lastAttemptAt < 5_000) return;

      requestInFlight = true;
      lastAttemptAt = now;
      articleApi.recordVisit(articleId, {
        sessionId,
        activeSeconds: seconds,
      })
        .then((response) => {
          const acceptedSeconds = Number.isInteger(response?.activeSeconds)
            ? response.activeSeconds
            : seconds;
          lastAcknowledgedSeconds = Math.max(lastAcknowledgedSeconds, acceptedSeconds);
          onMetrics?.(articleId, response);
        })
        .catch((error) => {
          if (!hasReportedError) {
            console.error('Could not record article engagement.', error);
            hasReportedError = true;
          }
        })
        .finally(() => {
          requestInFlight = false;
          if (queuedSeconds !== null && queuedSeconds > lastAcknowledgedSeconds) {
            const queued = queuedSeconds;
            queuedSeconds = null;
            send(queued, true);
          }
        });
    };

    const handleActivity = () => {
      if (!isVisible) return;
      const now = performance.now();
      if (now - lastActivitySignalAt < 500) return;
      accrue();
      lastActivityAt = now;
      lastActivitySignalAt = now;
    };

    const handleVisibilityChange = () => {
      accrue();
      isVisible = document.visibilityState === 'visible';
      lastTickAt = performance.now();
      if (isVisible) {
        lastActivityAt = lastTickAt;
        send(Math.floor(activeSeconds), lastAcknowledgedSeconds < 0);
      } else {
        send();
      }
    };

    const handlePageHide = () => {
      accrue();
      send();
    };

    const heartbeat = window.setInterval(() => {
      accrue();
      if (performance.now() - lastAttemptAt >= HEARTBEAT_MS) send();
    }, 1_000);

    const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach((eventName) => {
      document.addEventListener(eventName, handleActivity, { passive: true });
    });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    if (isVisible) send(0, true);

    return () => {
      accrue();
      send();
      window.clearInterval(heartbeat);
      activityEvents.forEach((eventName) => {
        document.removeEventListener(eventName, handleActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [articleId, onMetrics, sessionId]);
}

export function ArticleEngagementTracker({ articleId, onMetrics }) {
  useArticleEngagement(articleId, onMetrics);
  return null;
}
