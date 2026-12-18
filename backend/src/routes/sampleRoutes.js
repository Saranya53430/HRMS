import { Router } from 'express';
import { getSampleData } from '../controllers/sampleController.js';

const router = Router();

router.get('/', getSampleData);

export default router;
