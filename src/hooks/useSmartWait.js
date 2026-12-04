import { useRef, useEffect, useCallback } from "react";

export function useSmartWait(isPausedRef) {
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    const currentRunRef = runIdRef;
    return () => {
      mountedRef.current = false;
      currentRunRef.current += 1;
    };
  }, []);

  const beginRun = useCallback(() => {
    runIdRef.current += 1;
    return runIdRef.current;
  }, []);

  const cancelRun = useCallback(() => {
    runIdRef.current += 1;
  }, []);

  const smartWait = useCallback(
    async (ms, runId) => {
      let timePassed = 0;
      const step = 20;
      const isCancelled = () =>
        !mountedRef.current || (runId !== undefined && runId !== runIdRef.current);

      while (timePassed < ms) {
        if (isCancelled()) return false;
        while (isPausedRef.current) {
          if (isCancelled()) return false;
          await new Promise((r) => setTimeout(r, 50));
        }
        if (isCancelled()) return false;
        await new Promise((r) => setTimeout(r, step));
        timePassed += step;
      }
      return !isCancelled();
    },
    [isPausedRef],
  );

  return { smartWait, beginRun, cancelRun, mountedRef };
}
