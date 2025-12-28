import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import router from './routes';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', router);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`SES API listening on port ${env.port}`);
});
