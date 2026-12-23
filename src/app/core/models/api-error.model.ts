export interface ApiError {
  readonly status: number;
  readonly title: string;
  readonly detail: string;
  readonly url?: string;
}
