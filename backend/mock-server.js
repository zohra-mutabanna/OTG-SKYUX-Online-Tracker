import express from 'express';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
const port = Number(process.env.PORT || 3000);
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
const allowedOrigins = new Set([
  frontendUrl,
  'http://localhost:4200',
  'https://localhost:4200',
  'http://127.0.0.1:4200',
  'https://127.0.0.1:4200',
  'https://host.nxt.blackbaud.com'
]);

app.use(express.json());
app.use(cors({
  origin(origin, callback) {
    // Allow non-browser tools and allowed browser origins.
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }

    // Allow local LAN dev hosts such as http://192.168.x.x:4200.
    try {
      const parsed = new URL(origin);
      const isLocalLan = /^192\.168\./.test(parsed.hostname) && parsed.port === '4200';
      if (isLocalLan) {
        callback(null, true);
        return;
      }
    } catch {
      // Fall through to explicit CORS error.
    }

    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));

const users = [
  {
    id: 'mgr-1',
    uid: 'mgr-1',
    email: 'manager.demo@otg.local',
    username: 'Amanda (Manager)',
    role: 'manager',
    isActive: true,
    password: 'DemoPass123!'
  },
  {
    id: 'mnt-1',
    uid: 'mnt-1',
    email: 'mentor.demo@otg.local',
    username: 'Henry (Mentee)',
    role: 'mentor',
    managerId: 'mgr-1',
    isActive: true,
    password: 'DemoPass123!'
  },
  {
    id: 'emp-1',
    uid: 'emp-1',
    email: 'employee.demo@otg.local',
    username: 'Swati (Employee)',
    role: 'new_team_member',
    managerId: 'mgr-1',
    mentorId: 'mnt-1',
    isActive: true,
    password: 'DemoPass123!'
  }
];

const sessions = new Map();

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

function getUserFromAuthHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return undefined;
  }

  const token = header.slice('Bearer '.length).trim();
  const uid = sessions.get(token);
  if (!uid) {
    return undefined;
  }

  return users.find((user) => user.uid === uid && user.isActive !== false);
}

function requireAuth(req, res, next) {
  const user = getUserFromAuthHeader(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.authContext = {
    uid: user.uid,
    email: user.email
  };

  return next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'healthy', mode: 'local-demo', timestamp: new Date().toISOString() });
});

app.get('/api/public/supervisors', (_req, res) => {
  const supervisors = users
    .filter((u) => (u.role === 'manager' || u.role === 'mentor') && u.isActive !== false)
    .map((u) => ({ id: u.id, uid: u.uid, username: u.username, email: u.email, role: u.role }));

  res.json(supervisors);
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = users.find((u) => u.email.toLowerCase() === email && u.password === password && u.isActive !== false);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = crypto.randomUUID().replace(/-/g, '') + '.local.demo.token';
  sessions.set(token, user.uid);

  res.json({
    token,
    tokenType: 'idToken',
    ...sanitizeUser(user)
  });
});

app.post('/api/auth/signup', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const username = String(req.body?.username || '').trim();
  const role = String(req.body?.role || '').trim();
  const managerId = req.body?.managerId ? String(req.body.managerId) : undefined;
  const mentorId = req.body?.mentorId ? String(req.body.mentorId) : undefined;

  if (!email || !password || !username || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  if (!['manager', 'mentor', 'new_team_member'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role.' });
  }

  if (users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'User already exists.' });
  }

  const uid = `demo-${crypto.randomBytes(4).toString('hex')}`;
  const newUser = {
    id: uid,
    uid,
    email,
    username,
    role,
    managerId,
    mentorId,
    isActive: true,
    password
  };

  users.push(newUser);
  res.status(201).json(sanitizeUser(newUser));
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.slice('Bearer '.length).trim();
  if (token) {
    sessions.delete(token);
  }

  res.json({ message: 'Logged out successfully' });
});

app.get('/api/users', requireAuth, (_req, res) => {
  res.json(users.filter((u) => u.isActive !== false).map((u) => sanitizeUser(u)));
});

app.listen(port, () => {
  console.log('✅ Local demo backend running');
  console.log(`   URL: http://localhost:${port}/api`);
  console.log('   Mode: local-only (no Firebase, no external auth calls)');
  console.log('   Demo users:');
  console.log('   - manager.demo@otg.local / DemoPass123!');
  console.log('   - mentor.demo@otg.local / DemoPass123!');
  console.log('   - employee.demo@otg.local / DemoPass123!');
});
