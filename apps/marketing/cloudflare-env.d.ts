interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(colName?: string): Promise<T | null>;
  run<T = unknown>(): Promise<{ success: boolean; meta: unknown; results?: T[] }>;
  all<T = unknown>(): Promise<{ results: T[]; success: boolean; meta: unknown }>;
  raw<T = unknown[]>(): Promise<T[]>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<Array<{ results: T[]; success: boolean }>>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

interface CloudflareEnv {
  ASSETS?: { fetch(request: Request): Promise<Response> };
  DB_DEFAULT?: D1Database;
  DB_GIS?: D1Database;
  BETTER_AUTH_SECRET: string;
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  AWS_REGION?: string;
  SES_FROM_EMAIL?: string;
  ROOT_DOMAIN?: string;
  DEFAULT_TIMEZONE?: string;
}
