import { useEffect, useState } from 'react';
import { getArticle, patchArticle } from './api';
import type { Article, Scenario } from './types';
export function ArticleDetails({
  id,
  scenario,
  onClose,
}: {
  id: string;
  scenario: Scenario;
  onClose: () => void;
}) {
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setError('');
    getArticle(id, scenario)
      .then(setArticle)
      .catch(() => setError('Материал недоступен'));
  }, [id, scenario]);
  async function save() {
    if (!article) return;
    setBusy(true);
    setMessage('');
    try {
      await patchArticle(
        id,
        { note: article.note, status: article.status },
        scenario,
      );
      setMessage('Сохранено');
    } catch {
      setMessage('Не удалось сохранить');
    } finally {
      setBusy(false);
    }
  }
  async function toggleSaved() {
    if (!article) return;
    const next = { ...article, saved: !article.saved };
    setArticle(next);
    try {
      await patchArticle(id, { saved: next.saved }, scenario);
    } catch {
      setMessage('Не удалось изменить подборку');
    }
  }
  return (
    <section className="detail" aria-label="Материал">
      <button onClick={onClose}>← К списку</button>
      {error ? (
        <p role="alert">{error}</p>
      ) : !article ? (
        <p role="status">Загружаем материал…</p>
      ) : (
        <>
          <p className="eyebrow">
            {article.author} / {article.section}
          </p>
          <h2>{article.title}</h2>
          <p className="body">{article.body}</p>
          <button onClick={toggleSaved}>
            {article.saved ? 'Убрать из подборки' : 'В подборку'}
          </button>
          <label>
            Статус
            <select
              value={article.status}
              onChange={(e) =>
                setArticle({
                  ...article,
                  status: e.target.value as Article['status'],
                })
              }
            >
              <option value="draft">Черновик</option>
              <option value="ready">Готов к выпуску</option>
            </select>
          </label>
          <label>
            Заметка редактора
            <textarea
              value={article.note}
              onChange={(e) => setArticle({ ...article, note: e.target.value })}
            />
          </label>
          <button disabled={busy} onClick={save}>
            {busy ? 'Сохраняем…' : 'Сохранить'}
          </button>
          <p role="status">{message}</p>
        </>
      )}
    </section>
  );
}
