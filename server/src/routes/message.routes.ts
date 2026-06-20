import { Router } from 'express';
import { getMessages } from '../controllers/message.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/:conversationId', getMessages);

export default router;
