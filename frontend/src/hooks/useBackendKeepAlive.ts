import { useEffect } from 'react';

import { healthService } from '../services/healthService';

export const KEEP_ALIVE_INTERVAL_MS = 45_000;

export function useBackendKeepAlive(intervalMs = KEEP_ALIVE_INTERVAL_MS): void {
  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;

    const ping = async () => {
      if (inFlight || document.visibilityState !== 'visible') return;
      inFlight = true;
      try {
        await healthService.ping(controller.signal);
      } catch {
        return;
      } finally {
        inFlight = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void ping();
    };

    void ping();
    const timer = window.setInterval(() => void ping(), intervalMs);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      controller.abort();
    };
  }, [intervalMs]);
}
