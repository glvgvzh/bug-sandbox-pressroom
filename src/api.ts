import type { Article, Page, Patch, Scenario } from './types';
const origin = import.meta.env.VITE_API_URL || 'http://127.0.0.1:4310';
export async function request<T>(
  path: string,
  scenario: Scenario,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${origin}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Scenario': scenario,
      ...init.headers,
    },
  });
  return response.json() as Promise<T>;
}
export const listArticles = (
  q: string,
  section: string,
  page: number,
  scenario: Scenario,
) =>
  request<Page>(
    `/api/articles?${new URLSearchParams({ q, section, page: String(page) })}`,
    scenario,
  );
export const getArticle = (id: string, scenario: Scenario) =>
  request<Article>(`/api/articles/${id}`, scenario);
export const patchArticle = (id: string, patch: Patch, scenario: Scenario) =>
  request<Article>(`/api/articles/${id}`, scenario, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
