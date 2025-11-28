import { Router } from 'express';
import { getModels } from '../api/lmstudio.js';

export const modelRoutes = Router();

modelRoutes.get('/', async (req, res) => {
  try {
    const models = await getModels();
    if (!Array.isArray(models)) {
      // Return empty array instead of error - better UX
      return res.json([]);
    }
    res.json(models);
  } catch (error: any) {
    // If LM Studio is not available, return empty array instead of error
    // This allows the frontend to work even when LM Studio is not running
    const errorMessage = error?.message || error?.toString() || 'Failed to fetch models';
    const isConnectionError = errorMessage.includes('ECONNREFUSED') || 
                             errorMessage.includes('ENOTFOUND') || 
                             errorMessage.includes('Cannot connect to LM Studio') ||
                             errorMessage.includes('ETIMEDOUT');
    
    // Only log non-connection errors
    if (!isConnectionError) {
      console.error('Error fetching models:', errorMessage);
    }
    
    res.json([]);
  }
});

