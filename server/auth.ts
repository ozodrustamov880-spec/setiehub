import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db, Profile } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sitehub_jwt_super_secure_secret_key_2026_xyz';
export const ADMIN_ALLOWED_EMAIL = (process.env.ADMIN_EMAIL || 'ozodrustamov880@gmail.com').toLowerCase();

export interface AuthRequest extends Request {
  user?: Profile;
}

export function hashPassword(password: string): string {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}

export function comparePassword(password: string, hash: string): boolean {
  try {
    return bcrypt.compareSync(password, hash);
  } catch {
    return false;
  }
}

export function generateToken(user: Profile): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// Authentication middleware
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Autentifikatsiya talab qilinadi. Token topilmadi.'
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  if (!payload || !payload.id) {
    res.status(401).json({
      success: false,
      error: 'Yaroqsiz yoki muddati o\'tgan token.'
    });
    return;
  }

  const data = db.read();
  const user = data.profiles.find((p) => p.id === payload.id);

  if (!user) {
    res.status(401).json({
      success: false,
      error: 'Foydalanuvchi tizimda topilmadi.'
    });
    return;
  }

  if (!user.is_active) {
    res.status(403).json({
      success: false,
      error: 'Ushbu profil bloklangan yoki faol emas.'
    });
    return;
  }

  req.user = user;
  next();
}

// Role-based authorization middleware
export function requireRole(allowedRoles: ('admin' | 'developer' | 'client')[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Avtorizatsiya talab qilinadi.'
      });
      return;
    }

    if (req.user.role === 'admin') {
      // Super admin email verification
      if (req.user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL) {
        return next();
      }
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Ruxsat berilmadi. Ushbu amal faqat quyidagi rollar uchun: ${allowedRoles.join(', ')}`
      });
      return;
    }

    next();
  };
}

// Specific admin only middleware
export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Avtorizatsiya talab qilinadi.'
    });
    return;
  }

  const isSuperAdminEmail = req.user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
  if (req.user.role !== 'admin' || !isSuperAdminEmail) {
    res.status(403).json({
      success: false,
      error: 'Ushbu bo\'lim faqat Super Administrator uchun mo\'ljallangan!'
    });
    return;
  }

  next();
}
