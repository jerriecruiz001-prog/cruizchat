import { Router } from 'express';
import { createConversation, listConversations } from '../controllers/conversation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.post('/', createConversation);
router.get('/', listConversations);

export default router;
