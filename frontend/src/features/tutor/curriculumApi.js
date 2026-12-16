import api from "../../api/axios";

const base = "/tutor/curriculum";

export const fetchCurriculum = async (courseId) => {
  const { data } = await api.get(`${base}/${courseId}`);
  return data; // { course, sections: [{ ...section, lessons }] }
};

export const addSection = (courseId, title) =>
  api.post(`${base}/${courseId}/sections`, { title });

export const renameSection = (sectionId, title) =>
  api.put(`${base}/sections/${sectionId}`, { title });

export const deleteSection = (sectionId) =>
  api.delete(`${base}/sections/${sectionId}`);

export const addLesson = (sectionId, payload) =>
  api.post(`${base}/sections/${sectionId}/lessons`, payload);

export const updateLesson = (lessonId, payload) =>
  api.put(`${base}/lessons/${lessonId}`, payload);

export const deleteLesson = (lessonId) =>
  api.delete(`${base}/lessons/${lessonId}`);