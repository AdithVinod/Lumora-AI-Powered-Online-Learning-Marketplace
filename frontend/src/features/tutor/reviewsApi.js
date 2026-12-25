import api from "../../api/axios";

export const fetchTutorReviews = async (params) => {
  const { data } = await api.get("/tutor/reviews", { params });
  return data; // { reviews, total, page, hasMore, summary, courses }
};

export const replyToReview = async (reviewId, text) => {
  const { data } = await api.put(`/tutor/reviews/${reviewId}/reply`, { text });
  return data; // { reply: { text, repliedAt } }
};