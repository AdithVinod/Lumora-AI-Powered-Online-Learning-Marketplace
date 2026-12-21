import axios from "axios";
import api from "../../api/axios";

const base = (lessonId) => `/tutor/curriculum/lessons/${lessonId}`;

export const fetchLessonMedia = async (lessonId) => {
  const { data } = await api.get(`${base(lessonId)}/media`);
  return data; // { video, resources }
};

export const uploadLessonFile = async (lessonId, kind, file, onProgress) => {
  const { data: signed } = await api.post(`${base(lessonId)}/media/signature`, { kind });

  const form = new FormData();
  Object.entries(signed.fields).forEach(([key, value]) => form.append(key, value));
  form.append("file", file);

  // Plain axios: our app's token must not be sent to Cloudinary
  let uploaded;
  try {
    ({ data: uploaded } = await axios.post(signed.uploadUrl, form, {
      onUploadProgress: (e) => onProgress(Math.round((e.loaded / (e.total || file.size)) * 100)),
    }));
  } catch (err) {
    throw new Error(err.response?.data?.error?.message || "Upload failed", { cause: err });
  }

  await api.post(`${base(lessonId)}/media`, {
    kind,
    publicId: uploaded.public_id,
    name: file.name,
  });
};

export const removeVideo = (lessonId) => api.delete(`${base(lessonId)}/video`);

export const removeResource = (lessonId, resourceId) =>
  api.delete(`${base(lessonId)}/resources/${resourceId}`);