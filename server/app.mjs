import { createServer } from 'node:http';
import { fixtures } from './fixtures.mjs';
export function createApi({ load = fixtures, persist = () => {} } = {}) {
  let articles = load();
  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const scenario = req.headers['x-scenario'] || 'normal';
    const origin = req.headers.origin;
    if (
      origin &&
      /^http:\/\/(localhost|127\.0\.0\.1):(5173|4173)$/.test(origin)
    )
      res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PATCH, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, X-Scenario, If-Match',
    );
    res.setHeader('Access-Control-Expose-Headers', 'ETag, X-Request-Id');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', String(++createApi.sequence));
    const send = (status, body) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
      });
      res.end(JSON.stringify(body));
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    const q = url.searchParams.get('q') || '';
    const delay =
      scenario === 'slow'
        ? 1400
        : scenario === 'reorder'
          ? q.length === 1
            ? 1100
            : 100
          : 180;
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (req.method === 'GET' && url.pathname === '/api/articles') {
      if (scenario === 'list-error')
        return send(503, { message: 'Редакционный архив временно недоступен' });
      if (scenario === 'invalid-json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{');
        return;
      }
      if (scenario === 'invalid-shape')
        return send(200, { items: null, total: 'twelve' });
      const section = url.searchParams.get('section') || '';
      const page = Number(url.searchParams.get('page') || 1);
      if (!Number.isInteger(page) || page < 1)
        return send(400, { message: 'Некорректная страница' });
      const result =
        scenario === 'empty'
          ? []
          : articles.filter(
              (a) =>
                (!section || a.section === section) &&
                `${a.title} ${a.author}`
                  .toLowerCase()
                  .includes(q.toLowerCase()) &&
                (!url.searchParams.has('saved') || a.saved),
            );
      return send(200, {
        items: result.slice((page - 1) * 4, page * 4),
        page,
        pageSize: 4,
        total: result.length,
      });
    }
    const match = url.pathname.match(/^\/api\/articles\/(\d+)$/);
    if (match) {
      const item = articles.find((a) => a.id === match[1]);
      if (!item) return send(404, { message: 'Материал не найден' });
      res.setHeader('ETag', `"${item.revision}"`);
      if (req.method === 'GET') {
        if (scenario === 'detail-error')
          return send(503, { message: 'Материал временно недоступен' });
        return send(200, item);
      }
      if (req.method === 'PATCH') {
        if (scenario === 'save-error')
          return send(503, { message: 'Изменения не сохранены' });
        if (
          scenario === 'conflict' ||
          (req.headers['if-match'] &&
            req.headers['if-match'] !== `"${item.revision}"`)
        )
          return send(409, {
            message: 'Материал уже изменён другим редактором',
          });
        if (!req.headers['content-type']?.startsWith('application/json'))
          return send(415, { message: 'Ожидается JSON' });
        let raw = '';
        try {
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 16000)
              return send(413, { message: 'Слишком большой запрос' });
          }
          const patch = JSON.parse(raw);
          if (
            !patch ||
            typeof patch !== 'object' ||
            Array.isArray(patch) ||
            Object.keys(patch).some(
              (k) => !['note', 'saved', 'status'].includes(k),
            ) ||
            ('note' in patch &&
              (typeof patch.note !== 'string' || patch.note.length > 2000)) ||
            ('saved' in patch && typeof patch.saved !== 'boolean') ||
            ('status' in patch && !['draft', 'ready'].includes(patch.status))
          )
            return send(422, { message: 'Проверьте поля материала' });
          Object.assign(item, patch, { revision: item.revision + 1 });
          await persist(articles);
          res.setHeader('ETag', `"${item.revision}"`);
          return send(200, item);
        } catch {
          return send(400, { message: 'Некорректный JSON' });
        }
      }
      return send(405, { message: 'Метод не поддерживается' });
    }
    send(404, { message: 'Маршрут не найден' });
  });
}
createApi.sequence = 0;
