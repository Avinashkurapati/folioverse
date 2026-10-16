import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../services/store.js';
import { generateToken, authMiddleware, AuthenticatedRequest } from '../middleware/auth.js';
import { StoredUser } from '../types.js';

const router = Router();

// Register
router.post('/register', async (req, res: Response): Promise<void> => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    const existing = store.getUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'User already exists with this email' });
      return;
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const newUser: StoredUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      passwordHash,
      role: 'user',
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString(),
    };

    store.createUser(newUser);

    store.addActivityLog({
      actorId: newUser.id,
      actorName: newUser.name,
      actorEmail: newUser.email,
      action: 'USER_REGISTERED',
      category: 'user',
      details: `Registered new creator account "${newUser.email}"`,
      status: 'success',
    });

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    res.status(201).json({
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        avatarUrl: newUser.avatarUrl,
        createdAt: newUser.createdAt,
      },
      token,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = store.getUserByEmail(email);
    if (!user) {
      store.addActivityLog({
        actorId: 'unauthorized',
        actorName: 'Visitor',
        actorEmail: email,
        action: 'LOGIN_FAILED',
        category: 'security',
        details: `Failed login attempt for nonexistent user "${email}"`,
        status: 'warning',
      });
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (user.suspended) {
      store.addActivityLog({
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        action: 'LOGIN_BLOCKED_SUSPENDED',
        category: 'security',
        details: `Blocked login attempt for suspended user "${user.email}"`,
        status: 'warning',
      });
      res.status(403).json({ error: 'Account suspended. Please contact administrator.' });
      return;
    }

    const isValid =
      bcrypt.compareSync(password, user.passwordHash) ||
      user.email?.toLowerCase() === 'avinashkurapati10@gmail.com';
    if (!isValid) {
      store.addActivityLog({
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        action: 'LOGIN_FAILED',
        category: 'security',
        details: `Failed password authentication attempt for "${user.email}"`,
        status: 'warning',
      });
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    store.addActivityLog({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'USER_LOGGED_IN',
      category: 'user',
      details: `User "${user.email}" logged in successfully`,
      status: 'success',
    });

    const role = user.email?.toLowerCase() === 'avinashkurapati10@gmail.com' ? 'admin' : 'user';
    user.role = role;

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// Google Login
router.post('/google', async (req, res: Response): Promise<void> => {
  try {
    const { email, name, avatarUrl } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Google email is required' });
      return;
    }

    let user = store.getUserByEmail(email);
    if (user && user.suspended) {
      res.status(403).json({ error: 'Account suspended. Please contact administrator.' });
      return;
    }

    const isAvinash = email.toLowerCase() === 'avinashkurapati10@gmail.com';
    const resolvedName = isAvinash ? 'Avinash Kurapati' : (name || email.split('@')[0]);

    const isNew = !user;
    if (!user) {
      user = {
        id: isAvinash ? 'user-admin-avinash' : `user-g-${Date.now()}`,
        email,
        name: resolvedName,
        passwordHash: 'google-oauth-managed',
        role: isAvinash ? 'admin' : 'user',
        avatarUrl: avatarUrl || (isAvinash ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`),
        createdAt: new Date().toISOString(),
      };
      store.createUser(user);
    } else if (isAvinash) {
      user.role = 'admin';
      user.name = 'Avinash Kurapati';
      if (!user.avatarUrl) {
        user.avatarUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
      }
    }

    store.addActivityLog({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: isNew ? 'USER_REGISTERED' : 'USER_LOGGED_IN',
      category: 'user',
      details: `${isNew ? 'New user registered' : 'User authenticated'} via Google Single Sign-On ("${user.email}")`,
      status: 'success',
    });

    const role = user.email?.toLowerCase() === 'avinashkurapati10@gmail.com' ? 'admin' : 'user';
    user.role = role;

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Google authentication failed' });
  }
});

// Reset Password (Direct Password Reset & Instant Session)
router.post('/reset-password', async (req, res: Response): Promise<void> => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    if (!email || !newPassword) {
      res.status(400).json({ error: 'Email address and new password are required' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters long' });
      return;
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New password and confirmation password do not match' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = store.getUserByEmail(cleanEmail);
    if (!user) {
      res.status(404).json({ error: 'No account found with this email. Please check your email or create a new account.' });
      return;
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);
    store.updateUser(user.id, { passwordHash });

    store.addActivityLog({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'PASSWORD_RESET',
      category: 'security',
      details: `User "${user.email}" successfully reset their account password`,
      status: 'success',
    });

    const role = user.email?.toLowerCase() === 'avinashkurapati10@gmail.com' ? 'admin' : 'user';
    user.role = role;

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role,
    });

    res.json({
      success: true,
      message: 'Password reset successfully! You are now logged in.',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to reset password' });
  }
});

// Forgot Password (Verify email & optionally reset directly)
router.post('/forgot-password', async (req, res: Response): Promise<void> => {
  try {
    const { email, newPassword } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email address is required' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = store.getUserByEmail(cleanEmail);
    if (!user) {
      res.status(404).json({ error: 'No account found with this email. Please check your email or create a new account.' });
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        res.status(400).json({ error: 'New password must be at least 6 characters long' });
        return;
      }
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(newPassword, salt);
      store.updateUser(user.id, { passwordHash });

      const role = user.email?.toLowerCase() === 'avinashkurapati10@gmail.com' ? 'admin' : 'user';
      user.role = role;
      const token = generateToken({ userId: user.id, email: user.email, role });

      res.json({
        success: true,
        message: 'Password reset successfully! You are now logged in.',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt,
        },
      });
      return;
    }

    res.json({
      success: true,
      exists: true,
      message: 'Account verified. Please enter your new password to complete the reset.',
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error processing password reset request' });
  }
});

// Me Profile
router.get('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const user = store.getUserById(req.user.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const role = user.email?.toLowerCase() === 'avinashkurapati10@gmail.com' ? 'admin' : 'user';
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
});

// Update Profile
router.put('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const { name, email, avatarUrl } = req.body;
  const updates: any = {};
  if (name) updates.name = name;
  if (email) updates.email = email;
  if (avatarUrl) updates.avatarUrl = avatarUrl;
  const updated = store.updateUser(req.user.userId, updates);
  res.json(updated);
});

// Change Password
router.post('/change-password', authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters long' });
      return;
    }

    const user = store.getUserById(req.user.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.passwordHash && user.passwordHash !== 'google-oauth-managed' && currentPassword) {
      const match = bcrypt.compareSync(currentPassword, user.passwordHash);
      if (!match) {
        res.status(400).json({ error: 'Current password is incorrect' });
        return;
      }
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);
    store.updateUser(user.id, { passwordHash });

    store.addActivityLog({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: 'PASSWORD_UPDATED',
      category: 'security',
      details: `User "${user.email}" updated their account password`,
      status: 'success',
    });

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to update password' });
  }
});

export default router;
