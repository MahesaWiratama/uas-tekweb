import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../utils/apiHelper';

export const useFetch = (fetcher, options = {}) => {
  const { immediate = true, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  const isMountedRef = useRef(true);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async (...args) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current(...args);
      if (isMountedRef.current) {
        setData(result);
      }
      return result;
    } catch (err) {
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
      throw err;
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!immediate) {
      return undefined;
    }

    let isCancelled = false;

    Promise.resolve()
      .then(() => {
        if (!isCancelled && isMountedRef.current) {
          setIsLoading(true);
          setError(null);
        }
        return fetcherRef.current();
      })
      .then((result) => {
        if (!isCancelled && isMountedRef.current) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!isCancelled && isMountedRef.current) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!isCancelled && isMountedRef.current) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [immediate, fetcher]);

  return {
    data,
    isLoading,
    error,
    refetch: execute,
    setData,
  };
};
