import { useState } from 'react';
import { ArticleDetails } from './ArticleDetails';
import { useArticles } from './useArticles';
import type { Scenario } from './types';
const scenarios: Scenario[] = [
  'normal',
  'slow',
  'list-error',
  'empty',
  'reorder',
  'save-error',
  'invalid-json',
  'invalid-shape',
  'detail-error',
  'conflict',
];
export default function App() {
  const [screen, setScreen] = useState<'desk' | 'selection'>('desk');
  const [q, setQ] = useState('');
  const [section, setSection] = useState('');
  const [page, setPage] = useState(1);
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [selected, setSelected] = useState<string | null>(null);
  const data = useArticles(q, section, page, scenario);
  const visible =
    screen === 'selection'
      ? data.items.filter((item) => item.saved)
      : data.items;
  return (
    <>
      <header>
        <a className="brand" href="/">
          PRESSROOM<span>маленькая редакция, большие истории</span>
        </a>
        <span>Рабочее пространство · 01</span>
      </header>
      <main>
        <div className="heading">
          <div>
            <p className="eyebrow">Редакционный стол</p>
            <h1>Истории в работе</h1>
            <p>Читайте материалы, собирайте подборку и готовьте выпуск.</p>
          </div>
          <label className="scenario">
            Режим локального API
            <select
              aria-label="Режим локального API"
              value={scenario}
              onChange={(e) => setScenario(e.target.value as Scenario)}
            >
              {scenarios.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <nav aria-label="Разделы">
          <button
            aria-pressed={screen === 'desk'}
            onClick={() => {
              setScreen('desk');
              setSelected(null);
            }}
          >
            Все материалы
          </button>
          <button
            aria-pressed={screen === 'selection'}
            onClick={() => {
              setScreen('selection');
              setSelected(null);
            }}
          >
            Подборка
          </button>
        </nav>
        {selected ? (
          <ArticleDetails
            id={selected}
            scenario={scenario}
            onClose={() => setSelected(null)}
          />
        ) : (
          <>
            <div className="filters">
              <label>
                Поиск
                <input
                  placeholder="Название или автор"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </label>
              <label>
                Рубрика
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                >
                  <option value="">Все рубрики</option>
                  <option value="culture">Культура</option>
                  <option value="science">Наука</option>
                  <option value="travel">Путешествия</option>
                </select>
              </label>
              <span>{data.total} материалов</span>
            </div>
            {data.loading ? (
              <p role="status">Загружаем материалы…</p>
            ) : data.error ? (
              <div role="alert">
                <p>{data.error}</p>
                <button onClick={data.retry}>Повторить</button>
              </div>
            ) : visible.length > 0 ? (
              <div className="grid">
                {visible.map((item) => (
                  <article key={item.id}>
                    <p className="eyebrow">
                      {item.section} ·{' '}
                      {item.status === 'ready' ? 'Готов' : 'Черновик'}
                    </p>
                    <h2>
                      <button
                        className="title"
                        onClick={() => setSelected(item.id)}
                      >
                        {item.title}
                      </button>
                    </h2>
                    <p>{item.excerpt}</p>
                    <footer>
                      <span>{item.author}</span>
                      <span>{item.saved ? 'В подборке' : '—'}</span>
                    </footer>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-search">
                Материалы не найдены. Попробуйте изменить поисковый запрос или
                фильтры.
              </div>
            )}
            <div className="pagination">
              <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                Назад
              </button>
              <span>Страница {page}</span>
              <button
                disabled={page * 4 >= data.total}
                onClick={() => setPage(page + 1)}
              >
                Дальше
              </button>
            </div>
          </>
        )}
        <aside>
          Локальная редакция · данные сохраняются на этом компьютере
        </aside>
      </main>
    </>
  );
}
