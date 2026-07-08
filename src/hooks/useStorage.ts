import { useState, useEffect } from 'react';
import { StorageData } from '@/types/index';
import { storage } from '@/services/storage';

export function useStorage(keys: string[]) {
  const [data, setData] = useState<StorageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await storage.get(keys);
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Storage error'));
      } finally {
        setLoading(false);
      }
    })();
  }, [keys]);

  return { data, loading, error };
}

export function useSaveStorage() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const save = async (data: Partial<StorageData>) => {
    setSaving(true);
    try {
      await storage.save(data);
      setError(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Save failed'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { save, saving, error };
}
