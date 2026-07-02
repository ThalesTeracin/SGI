import { describe, it, expect } from "vitest";
import { createPaginatedResponse, PaginationParams } from "../../src/utils/pagination";

describe("createPaginatedResponse", () => {
  it("should return correct meta for single page with exact items", () => {
    const data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const params: PaginationParams = { page: 1, limit: 3 };

    const result = createPaginatedResponse(data, 3, params);

    expect(result.data).toEqual(data);
    expect(result.meta).toEqual({
      total: 3,
      page: 1,
      limit: 3,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    });
  });

  it("should detect hasNext when there are more items", () => {
    const data = [{ id: 1 }, { id: 2 }];
    const params: PaginationParams = { page: 1, limit: 2 };

    const result = createPaginatedResponse(data, 10, params);

    expect(result.meta.total).toBe(10);
    expect(result.meta.totalPages).toBe(5);
    expect(result.meta.hasNext).toBe(true);
    expect(result.meta.hasPrev).toBe(false);
  });

  it("should detect hasPrev when not on first page", () => {
    const data = [{ id: 11 }, { id: 12 }];
    const params: PaginationParams = { page: 3, limit: 5 };

    const result = createPaginatedResponse(data, 15, params);

    expect(result.meta.page).toBe(3);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.hasNext).toBe(false);
    expect(result.meta.hasPrev).toBe(true);
  });

  it("should handle middle page with both hasNext and hasPrev", () => {
    const data = Array.from({ length: 10 }, (_, i) => ({ id: i + 11 }));
    const params: PaginationParams = { page: 2, limit: 10 };

    const result = createPaginatedResponse(data, 30, params);

    expect(result.meta.page).toBe(2);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.hasNext).toBe(true);
    expect(result.meta.hasPrev).toBe(true);
  });

  it("should ceil totalPages correctly (partial last page)", () => {
    const data = [{ id: 1 }];
    const params: PaginationParams = { page: 1, limit: 10 };

    const result = createPaginatedResponse(data, 15, params);

    expect(result.meta.totalPages).toBe(2);
    expect(result.meta.hasNext).toBe(true);
  });

  it("should handle empty data with zero total", () => {
    const params: PaginationParams = { page: 1, limit: 10 };

    const result = createPaginatedResponse([], 0, params);

    expect(result.data).toEqual([]);
    expect(result.meta.total).toBe(0);
    expect(result.meta.totalPages).toBe(0);
    expect(result.meta.hasNext).toBe(false);
    expect(result.meta.hasPrev).toBe(false);
  });

  it("should return correct hasPrev for page 1", () => {
    const data = [{ id: 1 }];
    const params: PaginationParams = { page: 1, limit: 10 };

    const result = createPaginatedResponse(data, 100, params);

    expect(result.meta.hasPrev).toBe(false);
  });

  it("should return correct hasNext for last page", () => {
    const data = [{ id: 31 }];
    const params: PaginationParams = { page: 4, limit: 10 };

    const result = createPaginatedResponse(data, 31, params);

    expect(result.meta.totalPages).toBe(4);
    expect(result.meta.hasNext).toBe(false);
  });
});
