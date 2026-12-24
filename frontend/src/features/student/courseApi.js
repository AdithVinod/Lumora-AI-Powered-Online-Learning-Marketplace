import api from "../../api/axios";

export const fetchCourseDetail = async (courseId) => {
  const { data } = await api.get(`/courses/${courseId}`);
  return data; // { course, enrolled, stats, sections }
};

export const fetchPreview = async (courseId, lessonId) => {
  const { data } = await api.get(`/courses/${courseId}/preview/${lessonId}`);
  return data; // { title, url }
};