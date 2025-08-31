import { config } from 'dotenv';
config();

import '@/ai/flows/generate-tasks-flow.ts';
import '@/ai/flows/recommend-optimal-manager.ts';
import '@/ai/flows/suggest-optimal-manager.ts';