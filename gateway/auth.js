import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUser, findUserById } from './user.js';

const EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '15m';
const ISSUER = 'toko-gateway';

const DUMMY_HASH = bcrypt.hashSync('password-palsu', 10);

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET belum diisi. Isi file .env sebelum menjalankan gateway.');
  }

  return process.env.JWT_SECRET;
}

export async function login(req, res) {
  const { username, password } = req.body ?? {};

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      message: 'Username dan password wajib diisi',
    });
  }

  const user = findUser(username);
  const passwordOk = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH
  );

  if (!user || !passwordOk) {
    return res.status(401).json({
      message: 'Username atau password salah',
    });
  }

  const token = jwt.sign(
    {
      role: user.role,
    },
    getSecret(),
    {
      algorithm: 'HS256',
      subject: String(user.id),
      issuer: ISSUER,
      expiresIn: EXPIRES_IN,
    }
  );

  return res.json({
    message: 'Login berhasil',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    },
  });
}

export function requireAuth(req, res, next) {
  const user = getAuthenticatedUser(req);

  if (!user) {
    return res.status(401).json({ message: 'Token tidak valid atau sudah kedaluwarsa' });
  }

  req.user = user;
  return next();
}

export function getAuthenticatedUser(req) {
  const authorization = req.get('authorization') ?? '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return null;
  }

  try {
    const payload = jwt.verify(match[1], getSecret(), {
      algorithms: ['HS256'],
      issuer: ISSUER,
    });
    const user = findUserById(Number(payload.sub));

    if (!user || payload.role !== user.role) {
      return null;
    }

    return {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
    };
  } catch {
    return null;
  }
}

export function currentUser(req, res) {
  return res.json({
    data: req.user,
  });
}
