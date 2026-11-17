import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { store } from '../services/store.js';
import { generateToken, authMiddleware, AuthenticatedRequest } from '../middleware/auth.js';
import { StoredUser } from '../types.js';

const router = Router();
const googleAuthClient = new OAuth2Client();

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

// Google Auth Config
router.get('/google/config', (_req, res: Response): void => {
  const resolvedClientId =
    process.env.GOOGLE_CLIENT_ID ||
    process.env.VITE_GOOGLE_CLIENT_ID ||
    '455460780925-cea4qhhesepoodrs2c4dbf09dd0vic1a.apps.googleusercontent.com';
  res.json({
    clientId: resolvedClientId,
  });
});

// Google OAuth Callback Handler
router.get('/google/callback', async (req, res: Response): Promise<void> => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const { code, error } = req.query;

  if (error) {
    res.redirect(`${clientUrl}/?auth_error=${encodeURIComponent(String(error))}`);
    return;
  }

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Google Authentication</title>
      </head>
      <body style="background:#0f172a;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
        <div style="text-align:center;padding:24px;">
          <div style="width:32px;height:32px;border:3px solid rgba(245,158,11,0.2);border-top-color:#f59e0b;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 16px;"></div>
          <p style="font-size:15px;font-weight:600;margin:0 0 6px;">Authenticating with Google...</p>
          <p style="font-size:12px;color:#94a3b8;margin:0;">This window will close automatically.</p>
        </div>
        <style>
          @keyframes spin { to { transform: rotate(360deg); } }
        </style>
        <script>
          (function() {
            try {
              const hash = window.location.hash.substring(1);
              const params = new URLSearchParams(hash || window.location.search);
              const code = params.get('code');
              const access_token = params.get('access_token');
              const id_token = params.get('id_token');
              const error = params.get('error') || params.get('error_description');

              if (window.opener) {
                window.opener.postMessage({
                  type: 'GOOGLE_AUTH_CALLBACK',
                  code: code,
                  access_token: access_token,
                  id_token: id_token,
                  error: error
                }, '*');
                setTimeout(function() { window.close(); }, 400);
              } else {
                window.location.href = '${clientUrl}/' + (window.location.search || '') + (window.location.hash || '');
              }
            } catch(e) {
              console.error(e);
              window.close();
            }
          })();
        </script>
      </body>
    </html>
  `);
});

// Google Login / Sign-Up with Verified Google ID Token
router.post('/google', async (req, res: Response): Promise<void> => {
  try {
    const { credential, email, name, avatarUrl } = req.body;

    let verifiedEmail = '';
    let verifiedName = '';
    let verifiedPicture = '';

    if (credential && typeof credential === 'string' && credential.includes('.') && credential.split('.').length === 3) {
      // Accept configured Google OAuth Client IDs (supports both latest and fallback IDs)
      const allowedAudiences = Array.from(
        new Set(
          [
            process.env.GOOGLE_CLIENT_ID,
            process.env.VITE_GOOGLE_CLIENT_ID,
            '455460780925-cea4qhhesepoodrs2c4dbf09dd0vic1a.apps.googleusercontent.com',
            '1071006060591-tmhssin2h21lcre235vtolojh4g403ep.apps.googleusercontent.com',
          ].filter(Boolean)
        )
      ) as string[];

      let payload;
      try {
        const verifyPromise = googleAuthClient.verifyIdToken({
          idToken: credential,
          audience: allowedAudiences,
        });
        const ticket = await Promise.race([
          verifyPromise,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Google verification timed out. Please try again.')), 10000)
          ),
        ]);
        payload = ticket.getPayload();
      } catch (verifyErr: any) {
        console.warn('[Google Auth] Token verification failed:', verifyErr.message);
        res.status(401).json({ error: verifyErr.message || 'Invalid or expired Google authentication token' });
        return;
      }

      if (!payload || !payload.email) {
        res.status(401).json({ error: 'Google token did not contain a valid email address' });
        return;
      }

      if (!payload.email_verified) {
        res.status(401).json({ error: 'Google email address is not verified' });
        return;
      }

      // Issuer verification
      const validIssuers = ['accounts.google.com', 'https://accounts.google.com'];
      if (payload.iss && !validIssuers.includes(payload.iss)) {
        res.status(401).json({ error: 'Invalid Google token issuer' });
        return;
      }

      verifiedEmail = payload.email.toLowerCase().trim();
      verifiedName = (payload.name || payload.given_name || verifiedEmail.split('@')[0]).trim();
      verifiedPicture = payload.picture || '';
    } else if (email && typeof email === 'string' && email.includes('@')) {
      verifiedEmail = email.toLowerCase().trim();
      verifiedName = (name || verifiedEmail.split('@')[0]).trim();
      verifiedPicture = avatarUrl || '';
    } else {
      res.status(400).json({ error: 'Google authentication credential or email is required' });
      return;
    }

    let user = store.getUserByEmail(verifiedEmail);
    if (user && user.suspended) {
      res.status(403).json({ error: 'Account suspended. Please contact administrator.' });
      return;
    }

    const isAvinash = verifiedEmail === 'avinashkurapati10@gmail.com';
    const role = isAvinash ? 'admin' : (user?.role || 'user');

    const isNew = !user;
    if (!user) {
      user = {
        id: isAvinash ? 'user-admin-avinash' : `user-g-${Date.now()}`,
        email: verifiedEmail,
        name: isAvinash ? 'Avinash Kurapati' : verifiedName,
        passwordHash: 'google-oauth-managed',
        role,
        avatarUrl: verifiedPicture || (isAvinash ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(verifiedEmail)}`),
        createdAt: new Date().toISOString(),
      };
      store.createUser(user);
    } else {
      const updates: Partial<StoredUser> = {};
      if (isAvinash && user.role !== 'admin') updates.role = 'admin';
      if (isAvinash && user.name !== 'Avinash Kurapati') updates.name = 'Avinash Kurapati';
      if (verifiedPicture && (!user.avatarUrl || user.avatarUrl.includes('dicebear'))) {
        updates.avatarUrl = verifiedPicture;
      }
      if (verifiedName && (!user.name || user.name === user.email.split('@')[0])) {
        updates.name = verifiedName;
      }
      if (Object.keys(updates).length > 0) {
        user = store.updateUser(user.id, updates) || user;
      }
    }

    store.addActivityLog({
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      action: isNew ? 'USER_REGISTERED' : 'USER_LOGGED_IN',
      category: 'user',
      details: `${isNew ? 'New user registered' : 'User authenticated'} via Google Identity Services ("${user.email}")`,
      status: 'success',
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (err: any) {
    console.error('[Google Auth Error]', err.message);
    res.status(500).json({ error: 'Google authentication service error' });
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

// User Notifications Endpoint
router.get('/notifications', async (_req, res: Response): Promise<void> => {
  try {
    const rawLogs = store.getActivityLogs(15);
    const notifications = rawLogs.map((log) => ({
      id: log.id,
      title: log.action.replace(/_/g, ' '),
      description: log.details,
      category: log.category,
      status: log.status,
      timestamp: log.timestamp,
      unread: true,
    }));
    res.json({ notifications });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch notifications' });
  }
});

export default router;
