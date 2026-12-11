
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB } from './config/database.js';

import reportRoutes from './routes/reportRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const app = express();
const port = Number(process.env.PORT || 5000);


app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AquaPulse backend',
    message: 'Backend environment is running'
  });
});


app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);


async function startServer() {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(
          `AquaPulse backend listening on http://localhost:${port}`
      );
    });

  } catch (error) {
    console.error(
        'Failed to start AquaPulse backend:',
        error.message
    );

    process.exit(1);
  }
}

startServer();
