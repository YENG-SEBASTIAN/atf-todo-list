import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { healthService } from '../services/healthService';
import { KEEP_ALIVE_INTERVAL_MS, useBackendKeepAlive } from './useBackendKeepAlive';

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('useBackendKeepAlive', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(healthService.ping).mockReset().mockResolvedValue(undefined);
    setVisibility('visible');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('pings the backend on load and every 45 seconds', async () => {
    renderHook(() => useBackendKeepAlive());
    expect(healthService.ping).toHaveBeenCalledTimes(1);

    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS));
    expect(healthService.ping).toHaveBeenCalledTimes(2);

    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS));
    expect(healthService.ping).toHaveBeenCalledTimes(3);
  });

  it('pauses while the tab is hidden and pings as soon as it is visible again', async () => {
    renderHook(() => useBackendKeepAlive());
    await act(() => vi.advanceTimersByTimeAsync(0));

    act(() => setVisibility('hidden'));
    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS * 3));
    expect(healthService.ping).toHaveBeenCalledTimes(1);

    act(() => setVisibility('visible'));
    expect(healthService.ping).toHaveBeenCalledTimes(2);
  });

  it('does not stack pings while a cold start is still in progress', async () => {
    vi.mocked(healthService.ping).mockReturnValue(new Promise(() => {}));
    renderHook(() => useBackendKeepAlive());

    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS * 2));
    expect(healthService.ping).toHaveBeenCalledTimes(1);
  });

  it('ignores failed pings and stops after unmount', async () => {
    vi.mocked(healthService.ping).mockRejectedValue(new Error('offline'));
    const { unmount } = renderHook(() => useBackendKeepAlive());

    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS));
    expect(healthService.ping).toHaveBeenCalledTimes(2);

    unmount();
    await act(() => vi.advanceTimersByTimeAsync(KEEP_ALIVE_INTERVAL_MS * 2));
    expect(healthService.ping).toHaveBeenCalledTimes(2);
  });
});
