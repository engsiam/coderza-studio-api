import { paginate, PaginationQueryDto } from './pagination';

const items = Array.from({ length: 25 }, (_, i) => ({
  id: `item_${i}`,
  title: i % 5 === 0 ? `Alpha task ${i}` : `Task ${i}`,
  createdAt: new Date(2026, 0, i + 1).toISOString(),
}));

function query(partial: Partial<PaginationQueryDto>): PaginationQueryDto {
  return Object.assign(new PaginationQueryDto(), partial);
}

describe('paginate', () => {
  it('returns the requested page with correct meta', () => {
    const result = paginate(items, query({ page: 2, limit: 10 }), ['title']);
    expect(result.data).toHaveLength(10);
    expect(result.meta).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
  });

  it('searches across the given fields, case-insensitively', () => {
    const result = paginate(items, query({ search: 'alpha' }), ['title']);
    expect(result.meta.total).toBe(5);
    expect(result.data.every((i) => i.title.includes('Alpha'))).toBe(true);
  });

  it('sorts ascending and descending', () => {
    const asc = paginate(items, query({ sortBy: 'createdAt', order: 'asc', limit: 3 }), ['title']);
    const desc = paginate(items, query({ sortBy: 'createdAt', order: 'desc', limit: 3 }), ['title']);
    expect(asc.data[0].id).toBe('item_0');
    expect(desc.data[0].id).toBe('item_24');
  });

  it('clamps limit to 100', () => {
    const result = paginate(items, query({ limit: 500 }), ['title']);
    expect(result.meta.limit).toBe(100);
  });
});
