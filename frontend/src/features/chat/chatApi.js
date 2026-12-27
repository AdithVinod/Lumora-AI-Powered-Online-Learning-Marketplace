import api from "../../api/axios";

export const fetchConversations = async () => {
  const { data } = await api.get("/doubts/conversations");
  return data; // { conversations, unreadTotal }
};

// As a tutor pass the student's id; as a student leave it out
export const fetchMessages = async (courseId, studentId, params) => {
  const { data } = await api.get(`/doubts/${courseId}/messages`, {
    params: { ...params, ...(studentId && { student: studentId }) },
  });
  return data; // { messages, hasMore }
};