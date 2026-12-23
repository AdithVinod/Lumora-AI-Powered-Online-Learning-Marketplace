import api from "../../api/axios";

export const fetchOutline = async (courseId) => {
  const { data } = await api.get(`/student/learn/${courseId}`);
  return data; // { course, percent, completedAt, sections }
};

export const fetchLesson = async (courseId, lessonId) => {
  const { data } = await api.get(`/student/learn/${courseId}/lessons/${lessonId}`);
  return data.lesson;
};

export const setLessonComplete = async (courseId, lessonId, done) => {
  const url = `/student/learn/${courseId}/lessons/${lessonId}/complete`;
  const { data } = done ? await api.post(url) : await api.delete(url);
  return data; // { percent, completedAt }
};