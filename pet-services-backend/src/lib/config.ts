// Settings that must be right before the server may start.
const production = process.env.NODE_ENV === 'production';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET ?? '';
  if (!secret) throw new Error('JWT_SECRET is not set');
  if (production && (secret.length < 32 || secret.startsWith('change_this'))) {
    throw new Error('JWT_SECRET must be a random value of at least 32 characters in production');
  }
  return secret;
}

function corsOrigins(): string[] | true {
  const list = (process.env.CORS_ORIGINS ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  if (list.length) return list;
  if (production) throw new Error('CORS_ORIGINS is not set (the addresses of the app and the dashboard)');
  return true;
}

// The mock provider prints login codes to the log, which must never happen with real users.
if (production && (process.env.SMS_PROVIDER ?? 'mock') === 'mock') {
  throw new Error('SMS_PROVIDER=mock is not allowed in production');
}

export const config = {
  jwtSecret: jwtSecret(),
  corsOrigins: corsOrigins(),
  // Pet shops are switched off for the first release. Set SHOP_ENABLED=true to bring them back.
  shopEnabled: process.env.SHOP_ENABLED === 'true',
};
