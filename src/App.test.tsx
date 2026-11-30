import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, test, expect } from 'vitest';
import App from './App';
const article = {
  id: '1',
  title: 'Тихая музыка',
  section: 'culture',
  author: 'Анна',
  excerpt: 'История',
  body: 'Текст',
  saved: true,
  status: 'draft',
  note: '',
  revision: 1,
};
test('редакционный стол показывает материал и открывает чтение', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string) => ({
      json: async () =>
        input.includes('?')
          ? { items: [article], total: 1, page: 1, pageSize: 4 }
          : article,
    })),
  );
  render(<App />);
  expect(screen.getByRole('status')).toHaveTextContent('Загружаем');
  fireEvent.click(await screen.findByRole('button', { name: 'Тихая музыка' }));
  expect(await screen.findByText('Текст')).toBeVisible();
  expect(screen.getByLabelText('Заметка редактора')).toHaveValue('');
});

test('сетевая недоступность оставляет возможность повторить', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValue({
        json: async () => ({
          items: [article],
          total: 1,
          page: 1,
          pageSize: 4,
        }),
      }),
  );
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось');
  fireEvent.click(screen.getByRole('button', { name: 'Повторить' }));
  expect(await screen.findByText('Тихая музыка')).toBeVisible();
});

test('пустое состояние при поиске отображается корректно', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string) => ({
      json: async () =>
        input.includes('q=test')
          ? { items: [], total: 0, page: 1, pageSize: 4 }
          : { items: [article], total: 1, page: 1, pageSize: 4 },
    })),
  );

  render(<App />);
  await screen.findByRole('button', { name: article.title });
  const input = screen.getByPlaceholderText('Название или автор');
  fireEvent.change(input, {
    target: { value: 'test' },
  });
  expect(
    await screen.findByText(
      'Материалы не найдены. Попробуйте изменить поисковый запрос или фильтры.',
    ),
  ).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();

  fireEvent.change(input, { target: { value: '' } });
  await waitFor(() => {
    expect(
      screen.queryByText(
        'Материалы не найдены. Попробуйте изменить поисковый запрос или фильтры.',
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: article.title }),
    ).toBeInTheDocument();
  });
});
