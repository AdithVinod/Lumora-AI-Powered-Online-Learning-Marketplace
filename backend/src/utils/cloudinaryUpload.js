import cloudinary from '../config/cloudinary.js';

// Send an in-memory file to Cloudinary, return what we need to store
export const uploadBuffer = (buffer, folder) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: `lumora/${folder}`,
          resource_type: 'image',
          transformation: [{ width: 1280, crop: 'limit' }, { quality: 'auto' }],
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      )
      .end(buffer);
  });

// Never throws: a failed cleanup should not fail the request
export const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
};