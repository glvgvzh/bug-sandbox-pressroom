import { useEffect, useState } from 'react';
import { listArticles } from './api';
import type { Article, Scenario } from './types';
export function useArticles(
  q: string,
  section: string,
  page: number,
  scenario: Scenario,
) {
  const [items, setItems] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setLoading(true);
    setError('');
    listArticles(q, section, page, scenario)
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
      })
      .catch(() => setError('Не удалось загрузить материалы'))
      .finally(() => setLoading(false));
  }, [q, section, page, scenario, attempt]);
  return { items, total, loading, error, retry: () => setAttempt(attempt + 1) };
}
