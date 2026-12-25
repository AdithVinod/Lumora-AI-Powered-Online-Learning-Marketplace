import api from "../../api/axios";

export const fetchQuiz = async (courseId) => {
  const { data } = await api.get(`/tutor/quizzes/${courseId}`);
  return data; // { course, quiz|null, attempts }
};

export const saveQuiz = async (courseId, body) => {
  const { data } = await api.put(`/tutor/quizzes/${courseId}`, body);
  return data; // { quiz }
};

export const deleteQuiz = async (courseId) => {
  const { data } = await api.delete(`/tutor/quizzes/${courseId}`);
  return data;
};