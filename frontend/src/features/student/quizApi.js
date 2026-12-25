import api from "../../api/axios";

export const fetchQuiz = async (courseId) => {
  const { data } = await api.get(`/student/quizzes/${courseId}`);
  return data; // { quiz|null, best, attempts }
};

export const submitQuiz = async (courseId, body) => {
  const { data } = await api.post(`/student/quizzes/${courseId}/submit`, body);
  return data; // { score, total, percent, passed, passPercent, review }
};