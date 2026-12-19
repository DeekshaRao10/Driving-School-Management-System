import { useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';

export default function useTabParam(defaultTab) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || defaultTab;

  const setActiveTab = useCallback(
    (tab) => {
      const next = new URLSearchParams(searchParams);
      if (!tab || tab === defaultTab) {
        next.delete('tab');
      } else {
        next.set('tab', tab);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams, defaultTab]
  );

  return [activeTab, setActiveTab];
}
