import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { studentRoutes } from './modules/student/student.routes.js';
import { consultantRoutes } from './modules/consultant/consultant.routes.js';
import { schoolRoutes } from './modules/school/school.routes.js';
import { schoolProgramRoutes } from './modules/schoolProgram/schoolProgram.routes.js';
import { studentSchoolRoutes } from './modules/studentSchool/studentSchool.routes.js';
import { workspaceRoutes } from './modules/workspace/workspace.routes.js';
import { applicationRoutes } from './modules/application/application.routes.js';
import { essayRoutes } from './modules/essay/essay.routes.js';
import { resumeRoutes } from './modules/resume/resume.routes.js';
import { resumeAiRoutes } from './modules/resumeAi/resumeAi.routes.js';
import { profileEvaluationRoutes } from './modules/profileEvaluation/profileEvaluation.routes.js';
import { interviewRoutes } from './modules/interview/interview.routes.js';
import { messagingRoutes } from './modules/messaging/messaging.routes.js';
import { paymentRoutes } from './modules/payment/payment.routes.js';
import { knowledgeRoutes } from './modules/knowledge/knowledge.routes.js';
import { notificationRoutes } from './modules/notification/notification.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { paymentWebhookController } from './modules/payment/payment.webhook.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: true, // Allow request origin (e.g. frontend on Render/Vercel)
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.options('*', cors());
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

// Razorpay webhook: must get raw body before express.json()
app.post(
  '/webhooks/razorpay',
  express.raw({ type: 'application/json' }),
  paymentWebhookController.handleWebhook
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const api = express.Router();
api.use('/auth', authRoutes);
api.use('/students', studentRoutes);
api.use('/consultants', consultantRoutes);
api.use('/schools', schoolRoutes);
api.use('/school-programs', schoolProgramRoutes);
api.use('/student-schools', studentSchoolRoutes);
api.use('/workspace', workspaceRoutes);
api.use('/applications', applicationRoutes);
api.use('/essays', essayRoutes);
api.use('/resumes', resumeRoutes);
api.use('/resume-ai', resumeAiRoutes);
api.use('/profile-evaluations', profileEvaluationRoutes);
api.use('/interviews', interviewRoutes);
api.use('/messages', messagingRoutes);
api.use('/payments', paymentRoutes);
api.use('/knowledge', knowledgeRoutes);
api.use('/notifications', notificationRoutes);
api.use('/admin', adminRoutes);

app.use(config.apiPrefix, api);

app.use(errorHandler);

export default app;
