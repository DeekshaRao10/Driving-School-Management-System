import { useState, useEffect, useCallback, useRef } from 'react';
import { getApiErrorMessage } from '../services/api';

export default function useFetch(fetcher, deps = [], { enabled = true, initialData = null } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const depsKey = JSON.stringify(deps);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current();
        if (active) setData(result);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [enabled, depsKey, reloadTick]);

  useEffect(() => {
    if (!enabled || import.meta.env.VITE_USE_MOCKS !== 'true') return undefined;
    const onStorage = (e) => {
      if (e.key === 'firstgear_mock_db_v2') refetch();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [enabled, refetch]);

  return { data, loading, error, refetch, setData };
}
