import fs from 'fs';
import cloudinary from '../config/cloudinary.js';
import { ApiError } from './ApiError.js';

// Upload file to Cloudinary
export const uploadToCloudinary = async (localFilePath, folder = 'uploads') => {
  try {
    if (!localFilePath) {
      throw new ApiError(400, 'No file provided for upload');
    }

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: 'auto',
      folder: folder,
    });

    // Delete local file after successful upload
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    console.log('✅ File uploaded to Cloudinary:', response.secure_url);
    return response;
  } catch (error) {
    // Delete local file if upload fails
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    console.error('❌ Cloudinary upload error:', error.message);
    throw new ApiError(500, 'Error uploading file to Cloudinary');
  }
};

// Delete file from Cloudinary
export const deleteFromCloudinary = async (publicId) => {
  try {
    if (!publicId) {
      return null;
    }

    const response = await cloudinary.uploader.destroy(publicId);
    console.log('✅ File deleted from Cloudinary:', response);
    return response;
  } catch (error) {
    console.error('❌ Cloudinary delete error:', error.message);
    throw new ApiError(500, 'Error deleting file from Cloudinary');
  }
};

// Extract public ID from Cloudinary URL
export const getPublicIdFromUrl = (url) => {
  const parts = url.split('/');
  const fileName = parts[parts.length - 1].split('.')[0];
  return fileName;
};