import { randomUUID } from 'node:crypto';
import cloudinary from '../config/cloudinary.js';

// 'authenticated' files can only be opened through a URL signed by our server
const TYPE = 'authenticated';

export const KINDS = {
  video: { resourceType: 'video', maxBytes: 100 * 1024 * 1024, formats: 'mp4,mov,webm' },
  pdf: { resourceType: 'raw', maxBytes: 10 * 1024 * 1024 },
};

export const lessonFolder = (lessonId) => `lumora/lessons/${lessonId}/`;

// The server picks the file's id, so a tutor cannot overwrite another file
export const signUpload = (lessonId, kind) => {
  const { resourceType, formats } = KINDS[kind];
  const params = {
    timestamp: Math.floor(Date.now() / 1000),
    public_id: `${lessonFolder(lessonId)}${randomUUID()}${kind === 'pdf' ? '.pdf' : ''}`,
    asset_folder: `lumora/lessons/${lessonId}`,
    type: TYPE,
    ...(formats && { allowed_formats: formats }),
  };
  const { api_key, api_secret, cloud_name } = cloudinary.config();
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloud_name}/${resourceType}/upload`,
    fields: {
      ...params,
      api_key,
      signature: cloudinary.utils.api_sign_request(params, api_secret),
    },
  };
};

// Asks Cloudinary what was really uploaded instead of trusting the browser
export const findAsset = (publicId, kind) =>
  cloudinary.api.resource(publicId, {
    resource_type: KINDS[kind].resourceType,
    type: TYPE,
    media_metadata: true,
  });

export const signedUrl = (file, kind) =>
  cloudinary.url(file.publicId, {
    resource_type: KINDS[kind].resourceType,
    type: TYPE,
    sign_url: true,
    secure: true,
    version: file.version,
    ...(file.format && { format: file.format }),
  });

// Never throws: a failed cleanup should not fail the request
export const deleteMedia = async (publicId, kind) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: KINDS[kind].resourceType,
      type: TYPE,
      invalidate: true,
    });
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
};

export const deleteLessonFiles = (lesson) =>
  Promise.all([
    deleteMedia(lesson.video?.publicId, 'video'),
    ...lesson.resources.map((r) => deleteMedia(r.publicId, 'pdf')),
  ]);