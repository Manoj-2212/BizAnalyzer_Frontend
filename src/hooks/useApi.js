import { useCallback, useEffect, useRef, useState } from 'react';
import api from 'api/axios';

const cache = new Map();

export const clearApiCache = () => cache.clear();

const getJson = (url, params) => api.get(url, { params }).then(r => r.data);

/**
 * Loads a URL and remembers the answer. Going back to a page shows the last
 * data at once while a fresh copy loads in the background.
 */
export function useApi(url, fetcher = getJson) {
  const [state, setState] = useState(() => ({
    data: cache.get(url), error: null, busy: true
  }));
  const latest = useRef(0);

  const reload = useCallback(async (params) => {
    const id = ++latest.current;
    setState(s => ({ ...s, busy: true, error: null }));
    try {
      const data = await fetcher(url, params);
      cache.set(url, data);
      if (id === latest.current) setState({ data, error: null, busy: false });
    } catch (error) {
      if (id === latest.current) setState(s => ({ ...s, error, busy: false }));
    }
  }, [url, fetcher]);

  useEffect(() => {
    const requests = latest;
    if (cache.has(url)) setState(s => ({ ...s, data: cache.get(url) }));
    reload();
    return () => { requests.current += 1; };
  }, [url, reload]);

  const setData = useCallback((update) => {
    setState(s => {
      const data = update(s.data);
      cache.set(url, data);
      return { ...s, data };
    });
  }, [url]);

  return { ...state, reload, setData };
}
