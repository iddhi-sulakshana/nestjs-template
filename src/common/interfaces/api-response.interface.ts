export interface ApiResponseData<T = any> {
  status: number;
  message: string;
  data?: T;
  pagination?: OffsetPagination | CursorPagination;
  headers?: { name: string; value: string }[];
}

export interface OffsetPagination {
  page: number;
  size: number;
  total: number;
  pages: number;
}

export interface CursorPagination {
  cursor: number | null;
  hasMore: boolean;
  total: number;
  limit: number;
}
