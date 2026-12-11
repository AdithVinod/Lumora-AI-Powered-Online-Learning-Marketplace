import api from "../../api/axios";

export const fetchTutors = async (params) => {
  const { data } = await api.get("/admin/tutors", { params });
  return data; // { tutors, total, page, hasMore }
};

export const assignCategories = async (id, categoryIds) => {
  const { data } = await api.put(`/admin/tutors/${id}/categories`, { categories: categoryIds });
  return data.tutor;
};