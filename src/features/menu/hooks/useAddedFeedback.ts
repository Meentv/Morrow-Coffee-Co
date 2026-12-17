import { useEffect, useState } from "react";

export function useAddedFeedback(productId: string, resetMs = 1400) {
  const [added, setAdded] = useState(false);
  const [trackedId, setTrackedId] = useState(productId);

  if (trackedId !== productId) {
    setTrackedId(productId);
    setAdded(false);
  }

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), resetMs);
    return () => window.clearTimeout(timer);
  }, [added, resetMs]);

  return { added, confirm: () => setAdded(true) };
}
