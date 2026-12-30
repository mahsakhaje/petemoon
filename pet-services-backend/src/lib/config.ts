// Settings that must be right before the server may start.
// development: your own computer. staging: a test server. production: real users.
type AppEnv = 'development' | 'staging' | 'production';

// A built server (NODE_ENV=production) is treated as the real one unless it says it is staging.
function appEnvironment(): AppEnv {
  const built = process.env.NODE_ENV === 'production';
  const value = process.env.APP_ENV || (built ? 'production' : 'development');
  if (value !== 'development' && value !== 'staging' && value !== 'production') {
    throw new Error('APP_ENV must be development, staging or production');
  }
  if (built && value === 'development') throw new Error('APP_ENV=development is not allowed with NODE_ENV=production');
  return value;
}

const appEnv = appEnvironment();
const production = appEnv === 'production';
// A test server is reachable from the internet, so it needs the same protections.
const deployed = appEnv !== 'development';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET ?? '';
  if (!secret) throw new Error('JWT_SECRET is not set');
  if (deployed && (secret.length < 32 || secret.startsWith('change_this'))) {
    throw new Error('JWT_SECRET must be a random value of at least 32 characters on a server');
  }
  return secret;
}

function corsOrigins(): string[] | true {
  const list = (process.env.CORS_ORIGINS ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  if (list.length) return list;
  if (deployed) throw new Error('CORS_ORIGINS is not set (the addresses of the app and the dashboard)');
  return true;
}

// The mock provider prints login codes to the log, which must never happen with real users.
if (production && (process.env.SMS_PROVIDER ?? 'mock') === 'mock') {
  throw new Error('SMS_PROVIDER=mock is not allowed in production');
}
if (production && !process.env.KAVENEGAR_API_KEY) throw new Error('KAVENEGAR_API_KEY is not set');
if (deployed && process.env.RATE_LIMIT === 'off') throw new Error('RATE_LIMIT=off is only for development');

export const config = {
  appEnv,
  jwtSecret: jwtSecret(),
  corsOrigins: corsOrigins(),
  // Pet shops are switched off for the first release. Set SHOP_ENABLED=true to bring them back.
  shopEnabled: process.env.SHOP_ENABLED === 'true',
};
