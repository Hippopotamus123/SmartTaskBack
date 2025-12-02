import express, { Request, Response } from "express";
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// --- MongoDB Connection ---
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/smarttasks";

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connecté à MongoDB (smarttasks)');
  })
  .catch((err) => {
    console.error('❌ Erreur de connexion à MongoDB:', err);
    process.exit(1);
  });

// --- Middleware ---
app.use(express.json());
app.use(cors());

// --- Routes ---
app.get("/", (req: Request, res: Response) => {
  res.send("🚀 SmartTasks Backend API");
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// --- Error handling ---
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// --- Start Server ---
app.listen(port, () => {
  console.log(`🚀 Backend running at http://localhost:${port}`);
});