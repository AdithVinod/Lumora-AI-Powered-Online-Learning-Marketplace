import api from "../../api/axios";

export const fetchCourseReviews = async (courseId, params) => {
  const { data } = await api.get(`/courses/${courseId}/reviews`, { params });
  return data; // { reviews, total, page, hasMore, summary, mine }
};

export const saveReview = async (courseId, body) => {
  const { data } = await api.put(`/student/reviews/${courseId}`, body);
  return data; // { review }
};

export const deleteReview = async (courseId) => {
  const { data } = await api.delete(`/student/reviews/${courseId}`);
  return data;
};