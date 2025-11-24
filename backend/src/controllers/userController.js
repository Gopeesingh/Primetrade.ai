import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { User } from '../models/User.js';
import { uploadToCloudinary, deleteFromCloudinary, getPublicIdFromUrl } from '../utils/cloudinaryUtils.js';
import jwt from 'jsonwebtoken';
import { validateEmail, validateUsername, validatePassword, validateEmptyFields } from '../utils/validators.js';
import { CLOUDINARY_FOLDER } from '../constants/index.js';

// Generate access and refresh tokens
const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, 'Error generating tokens');
  }
};

// Register User
export const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password, fullName } = req.body;

  // Validation - Check empty fields
  if (validateEmptyFields([fullName, username, email, password])) {
    throw new ApiError(400, 'All fields are required');
  }

  // Validate email format
  if (!validateEmail(email)) {
    throw new ApiError(400, 'Invalid email format');
  }

  // Validate username
  if (!validateUsername(username)) {
    throw new ApiError(400, 'Username must be 3-20 characters, alphanumeric');
  }

  // Validate password
  if (!validatePassword(password)) {
    throw new ApiError(400, 'Password must be at least 6 characters with letters and numbers');
  }

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
  });

  if (existingUser) {
    throw new ApiError(409, 'User with email or username already exists');
  }

  // Check for avatar file
  const avatarLocalPath = req.files?.avatar?.[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, 'Avatar file is required');
  }

  // Check for cover image (optional)
  let coverImageLocalPath;
  if (req.files?.coverImage?.[0]?.path) {
    coverImageLocalPath = req.files.coverImage[0].path;
  }

  // Upload avatar to Cloudinary
  const avatar = await uploadToCloudinary(avatarLocalPath, CLOUDINARY_FOLDER.AVATARS);

  if (!avatar?.secure_url) {
    throw new ApiError(500, 'Error uploading avatar to Cloudinary');
  }

  // Upload cover image if provided
  let coverImage = null;
  if (coverImageLocalPath) {
    coverImage = await uploadToCloudinary(coverImageLocalPath, CLOUDINARY_FOLDER.COVERS);
  }

  // Create user in database
  const user = await User.create({
    fullName,
    avatar: avatar.secure_url,
    coverImage: coverImage?.secure_url || '',
    email: email.toLowerCase(),
    password,
    username: username.toLowerCase(),
  });

  // Fetch created user without sensitive data
  const createdUser = await User.findById(user._id).select('-password -refreshToken');

  if (!createdUser) {
    throw new ApiError(500, 'Error creating user');
  }

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, 'User registered successfully'));
});

// Login User
export const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  // Check if email or username is provided
  if (!username && !email) {
    throw new ApiError(400, 'Email or username is required');
  }

  // Validate password
  if (!password) {
    throw new ApiError(400, 'Password is required');
  }

  // Find user by email or username
  const user = await User.findOne({
    $or: [{ username: username?.toLowerCase() }, { email: email?.toLowerCase() }],
  }).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Check password
  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid password');
  }

  // Generate tokens
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

  // Get user without sensitive data
  const loggedInUser = await User.findById(user._id).select('-password -refreshToken');

  // Cookie options
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  return res
    .status(200)
    .cookie('accessToken', accessToken, options)
    .cookie('refreshToken', refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        'User logged in successfully'
      )
    );
});

// Logout User
export const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { refreshToken: undefined },
    },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  return res
    .status(200)
    .clearCookie('accessToken', options)
    .clearCookie('refreshToken', options)
    .json(new ApiResponse(200, {}, 'User logged out successfully'));
});

// Refresh Access Token
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token is missing');
  }

  try {
    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    if (user.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, 'Refresh token is expired or used');
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    };

    return res
      .status(200)
      .cookie('accessToken', accessToken, options)
      .cookie('refreshToken', refreshToken, options)
      .json(
        new ApiResponse(200, { accessToken, refreshToken }, 'Access token refreshed')
      );
  } catch (error) {
    throw new ApiError(401, error?.message || 'Invalid refresh token');
  }
});

// Get Current User
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, 'Current user fetched successfully'));
});

// Update Account Details
export const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;

  if (!fullName || !email) {
    throw new ApiError(400, 'Full name and email are required');
  }

  if (!validateEmail(email)) {
    throw new ApiError(400, 'Invalid email format');
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { fullName, email: email.toLowerCase() },
    },
    { new: true }
  ).select('-password -refreshToken');

  return res
    .status(200)
    .json(new ApiResponse(200, user, 'Account details updated successfully'));
});

// Update Avatar
export const updateUserAvatar = asyncHandler(async (req, res) => {
  const avatarLocalPath = req.file?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, 'Avatar file is missing');
  }

  // Get old avatar for deletion
  const oldUser = await User.findById(req.user._id);

  if (oldUser?.avatar) {
    const publicId = getPublicIdFromUrl(oldUser.avatar);
    await deleteFromCloudinary(publicId);
  }

  // Upload new avatar
  const avatar = await uploadToCloudinary(avatarLocalPath, CLOUDINARY_FOLDER.AVATARS);

  if (!avatar?.secure_url) {
    throw new ApiError(500, 'Error uploading avatar');
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { avatar: avatar.secure_url },
    },
    { new: true }
  ).select('-password -refreshToken');

  return res
    .status(200)
    .json(new ApiResponse(200, user, 'Avatar updated successfully'));
});

// Update Cover Image
export const updateUserCoverImage = asyncHandler(async (req, res) => {
  const coverImageLocalPath = req.file?.path;

  if (!coverImageLocalPath) {
    throw new ApiError(400, 'Cover image file is missing');
  }

  // Get old cover image for deletion
  const oldUser = await User.findById(req.user._id);

  if (oldUser?.coverImage) {
    const publicId = getPublicIdFromUrl(oldUser.coverImage);
    await deleteFromCloudinary(publicId);
  }

  // Upload new cover image
  const coverImage = await uploadToCloudinary(coverImageLocalPath, CLOUDINARY_FOLDER.COVERS);

  if (!coverImage?.secure_url) {
    throw new ApiError(500, 'Error uploading cover image');
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { coverImage: coverImage.secure_url },
    },
    { new: true }
  ).select('-password -refreshToken');

  return res
    .status(200)
    .json(new ApiResponse(200, user, 'Cover image updated successfully'));
});

// Change Password
export const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, 'Old and new passwords are required');
  }

  if (!validatePassword(newPassword)) {
    throw new ApiError(400, 'Password must be at least 6 characters with letters and numbers');
  }

  const user = await User.findById(req.user._id).select('+password');

  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(401, 'Invalid old password');
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Password changed successfully'));
});

// Get Channel Profile
export const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username?.trim()) {
    throw new ApiError(400, 'Username is required');
  }

  const channel = await User.aggregate([
    {
      $match: { username: username.toLowerCase() },
    },
    {
      $project: {
        fullName: 1,
        username: 1,
        avatar: 1,
        coverImage: 1,
        email: 1,
        createdAt: 1,
      },
    },
  ]);

  if (!channel?.length) {
    throw new ApiError(404, 'Channel not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, channel[0], 'Channel profile fetched successfully'));
});