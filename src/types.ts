export type Article = {
  id: string;
  title: string;
  section: 'culture' | 'science' | 'travel';
  author: string;
  excerpt: string;
  body: string;
  saved: boolean;
  status: 'draft' | 'ready';
  note: string;
  revision: number;
};
export type Page = {
  items: Article[];
  page: number;
  total: number;
  pageSize: number;
};
export type Scenario =
  | 'normal'
  | 'slow'
  | 'list-error'
  | 'empty'
  | 'reorder'
  | 'save-error'
  | 'invalid-json'
  | 'invalid-shape'
  | 'detail-error'
  | 'conflict';
export type Patch = Partial<Pick<Article, 'saved' | 'status' | 'note'>>;
