import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.accessTokenTtl });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.refreshTokenTtl });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.jwtSecret);
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.jwtRefreshSecret);
}
