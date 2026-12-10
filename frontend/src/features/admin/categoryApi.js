import api from "../../api/axios";

export const fetchCategories = async () => {
  const { data } = await api.get("/admin/categories");
  return data.categories;
};

export const createCategory = async (payload) => {
  const { data } = await api.post("/admin/categories", payload);
  return data.category;
};

export const updateCategory = async (id, payload) => {
  const { data } = await api.patch(`/admin/categories/${id}`, payload);
  return data.category;
};

export const deleteCategory = async (id) => {
  await api.delete(`/admin/categories/${id}`);
};
