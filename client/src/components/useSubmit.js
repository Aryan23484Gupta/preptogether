import { useState } from 'react';

// Runs one action at a time and keeps its error for the page.
export function useSubmit(action) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (...args) => {
    if (isBusy) return;
    setIsBusy(true);
    setError(null);
    try {
      await action(...args);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setIsBusy(false);
    }
  };
  return { submit, isBusy, error };
}
