import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { config } from './lib/config';

import authRoutes from './routes/auth.routes';
import providerRoutes from './routes/provider.routes';
import serviceRoutes from './routes/service.routes';
import bookingRoutes from './routes/booking.routes';
import orderRoutes from './routes/order.routes';
import adminRoutes from './routes/admin.routes';
import userRoutes from './routes/user.routes';
import eventRoutes from './routes/event.routes';
import articleRoutes from './routes/article.routes';
import parkRoutes from './routes/park.routes';
import doctorRoutes from './routes/doctor.routes';
import reviewRoutes from './routes/review.routes';
import questionRoutes from './routes/question.routes';
import { startReminders } from './lib/reminders';
import { errorHandler } from './middleware/error.middleware';


const app = express();
const PORT = process.env.PORT || 3001;

// Behind a reverse proxy the visitor's address is in X-Forwarded-For.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.use(cors({ origin: config.corsOrigins }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
// Document and picture uploads are larger; their route reads the body itself, after checking who is sending it.
const json = express.json();
app.use((req, res, next) =>
  req.method === 'POST' && /\/(documents|photo)\/?$/.test(req.path) ? next() : json(req, res, next)
);

app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/parks', parkRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/questions', questionRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', environment: config.appEnv, timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${config.appEnv})`);
  startReminders();
});

export default app;
