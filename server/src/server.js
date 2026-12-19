import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { Server as SocketServer } from 'socket.io';
import { connectDatabase } from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import connectionRoutes from './routes/connectionRoutes.js';
import doubtRoutes from './routes/doubtRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import User from './models/User.js';
import { verifyToken } from './utils/token.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim());
const io = new SocketServer(server, { cors: { origin: allowedOrigins, methods: ['GET', 'POST'] } });

app.set('io', io);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`));
    next();
  });
}
app.use('/uploads', express.static(path.resolve('uploads'), { maxAge: '1d', fallthrough: false }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'SeniorConnect API' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);

// One-service deployment: after `npm run build`, Express serves the React app too.
const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  return res.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) next();
  });
});
app.use(notFound);
app.use(errorHandler);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select('_id');
    if (!user) return next(new Error('Authentication required'));
    socket.data.userId = user._id.toString();
    next();
  } catch {
    next(new Error('Authentication required'));
  }
});

io.on('connection', (socket) => {
  socket.join(`user:${socket.data.userId}`);
});

const port = Number(process.env.PORT || 5000);
connectDatabase()
  .then(() => server.listen(port, () => console.log(`SeniorConnect API listening on port ${port}`)))
  .catch((error) => {
    console.error('Unable to start SeniorConnect API:', error.message);
    process.exit(1);
  });
