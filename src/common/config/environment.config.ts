type Environment = Record<string, unknown>;

function required(env: Environment, key: string): string {
  const value = env[key];
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Variable obligatoria inválida o ausente: ${key}`);
  return value;
}

function port(env: Environment, key: string, fallback?: string): number {
  const value = env[key] ?? fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error(`Puerto inválido: ${key}`);
  }
  return Number(value);
}

export function databaseOptions(env: Environment) {
  return {
    host: required(env, 'DB_HOST'),
    port: port(env, 'DB_PORT'),
    username: required(env, 'DB_USERNAME'),
    password: required(env, 'DB_PASSWORD'),
    database: required(env, 'DB_DATABASE'),
  };
}

function choice(env: Environment, key: string, values: string[], fallback: string): string {
  const value = env[key] ?? fallback;
  if (typeof value !== 'string' || !values.includes(value)) throw new Error(`Variable inválida: ${key}`);
  return value;
}

export function validateEnvironment(env: Environment): Environment {
  databaseOptions(env);
  required(env, 'JWT_SECRET');
  required(env, 'BASE_ARCHIVOS');
  port(env, 'PORT', '3000');
  port(env, 'SMTP_PORT', '587');
  choice(env, 'NODE_ENV', ['development', 'test', 'production'], 'development');
  choice(env, 'LOG_LEVEL', ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'], 'info');
  const secure = choice(env, 'COOKIE_SECURE', ['true', 'false'], 'true');
  const sameSite = choice(env, 'COOKIE_SAME_SITE', ['strict', 'lax', 'none'], 'lax');
  if (sameSite === 'none' && secure !== 'true') throw new Error('COOKIE_SAME_SITE=none requiere COOKIE_SECURE=true');
  choice(env, 'SMTP_SECURE', ['true', 'false'], 'false');
  choice(env, 'DEMO_SEED_ENABLED', ['true', 'false'], 'false');
  if (env.JWT_EXPIRES_IN !== undefined) required(env, 'JWT_EXPIRES_IN');
  if (env.LOG_DIR !== undefined) required(env, 'LOG_DIR');
  const origins = env.CORS_ORIGINS ?? '';
  if (typeof origins !== 'string') throw new Error('Variable inválida: CORS_ORIGINS');
  for (const origin of origins
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)) {
    try {
      const url = new URL(origin);
      if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) throw new Error();
    } catch {
      throw new Error('CORS_ORIGINS debe contener orígenes HTTP o HTTPS exactos.');
    }
  }
  return env;
}
