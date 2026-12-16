import api from "../../api/axios";

export const fetchCatalog = async (params) => {
  const { data } = await api.get("/courses", { params });
  return data; // { courses, total, page, hasMore }
};

export const fetchCatalogCategories = async () => {
  const { data } = await api.get("/courses/categories");
  return data.categories;
};