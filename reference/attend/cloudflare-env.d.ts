declare global {
  interface D1Database {
    prepare(query: string): unknown;
    batch<T = unknown>(statements: unknown[]): Promise<T[]>;
    exec(query: string): Promise<unknown>;
  }

  interface CloudflareEnv {
    DB_DEFAULT?: D1Database;
    DB_GIS?: D1Database;
    ROOT_DOMAIN?: string;
    AWS_REGION?: string;
    SES_FROM_EMAIL?: string;
    AWS_ACCESS_KEY_ID: string;
    AWS_SECRET_ACCESS_KEY: string;
    BETTER_AUTH_SECRET: string;
    SES_WEBHOOK_SECRET?: string;
  }
}

export {};
