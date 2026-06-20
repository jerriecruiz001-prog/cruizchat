import { Router } from 'express';
import { listUsers, searchUsers } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All user routes require auth
router.use(authenticate);

router.get('/', listUsers);
router.get('/search', searchUsers);

export default router;
