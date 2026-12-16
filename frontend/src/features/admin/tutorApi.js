import api from "../../api/axios";

export const fetchTutors = async (params) => {
  const { data } = await api.get("/admin/tutors", { params });
  return data; // { tutors, total, page, hasMore }
};

