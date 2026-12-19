import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '../services/api';

export default function useMutation(mutator, { successMessage, onSuccess, showToast = true } = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const res = await mutator(...args);
        if (showToast && successMessage) toast.success(successMessage);
        await onSuccess?.(res);
        return res;
      } catch (err) {
        const msg = getApiErrorMessage(err);
        setError(msg);
        if (showToast) toast.error(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [mutator, successMessage, onSuccess, showToast]
  );

  return { mutate, loading, error };
}
