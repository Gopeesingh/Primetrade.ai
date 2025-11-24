import { Router } from 'express';
import { upload } from '../middlewares/multerMiddleware.js';
import { verifyJWT } from '../middlewares/authMiddleware.js';
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  changeCurrentPassword,
  getUserChannelProfile,
} from '../controllers/userController.js';

const router = Router();

// Public routes
router.post(
  '/register',
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  registerUser
);

router.post('/login', loginUser);
router.post('/refresh-token', refreshAccessToken);

// Protected routes
router.post('/logout', verifyJWT, logoutUser);
router.get('/current-user', verifyJWT, getCurrentUser);
router.patch('/update-profile', verifyJWT, updateAccountDetails);
router.patch('/avatar', verifyJWT, upload.single('avatar'), updateUserAvatar);
router.patch('/cover-image', verifyJWT, upload.single('coverImage'), updateUserCoverImage);
router.patch('/change-password', verifyJWT, changeCurrentPassword);
router.get('/channel/:username', verifyJWT, getUserChannelProfile);

export default router;