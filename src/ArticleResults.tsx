import type { Article } from './types'

function ArticleResults({
  visible,
  data,
  setSelected,
}: {
  visible: Article[]
  data: {
    loading: boolean
    error: string
    retry: () => void
  }
  setSelected: (id: string) => void
}) {
  return (
    <>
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
                {item.section} · {item.status === 'ready' ? 'Готов' : 'Черновик'}
              </p>
              <h2>
                <button className="title" onClick={() => setSelected(item.id)}>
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
        <div className="empty-search">Материалы не найдены. Попробуйте изменить поисковый запрос или фильтры.</div>
      )}
    </>
  )
}

export default ArticleResults
