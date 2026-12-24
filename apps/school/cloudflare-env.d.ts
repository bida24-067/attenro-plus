declare global {
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = unknown>(colName?: string): Promise<T | null>;
    all<T = unknown>(): Promise<{ results: T[] }>;
    run<T = unknown>(): Promise<T>;
  }

  interface D1Database {
    prepare(query: string): D1PreparedStatement;
    batch<T = unknown>(statements: unknown[]): Promise<T[]>;
    exec(query: string): Promise<unknown>;
  }

  interface R2Bucket {
    get(key: string): Promise<unknown | null>;
    put(key: string, value: unknown, options?: unknown): Promise<unknown>;
    delete(keys: string | string[]): Promise<void>;
  }

  interface CloudflareEnv {
    DB_CONTROL?: D1Database;
    R2_CONTROL?: R2Bucket;
    DB_GIS?: D1Database;
    R2_GIS?: R2Bucket;
    ROOT_DOMAIN?: string;
    AWS_REGION?: string;
    SES_FROM_EMAIL?: string;
    AWS_ACCESS_KEY_ID: string;
    AWS_SECRET_ACCESS_KEY: string;
    BETTER_AUTH_SECRET: string;
    SUPER_ADMIN_AUTH_SECRET?: string;
    SES_WEBHOOK_SECRET?: string;
    [key: string]: unknown;
  }
}

export {};
