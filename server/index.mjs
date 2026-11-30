import {
  mkdirSync,
  readFileSync,
  existsSync,
  writeFileSync,
  renameSync,
} from 'node:fs';
import { createApi } from './app.mjs';
import { fixtures } from './fixtures.mjs';
const directory = new URL('../.data/', import.meta.url);
mkdirSync(directory, { recursive: true });
const file = new URL('articles.json', directory);
const server = createApi({
  load: () =>
    existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fixtures(),
  persist: (data) => {
    const temp = new URL('articles.tmp', directory);
    writeFileSync(temp, JSON.stringify(data, null, 2));
    renameSync(temp, file);
  },
});
server.listen(Number(process.env.PORT || 4310), '127.0.0.1', () =>
  console.log(`Pressroom API: http://127.0.0.1:${server.address().port}`),
);
