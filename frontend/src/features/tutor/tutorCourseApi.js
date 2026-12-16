import api from "../../api/axios";

export const fetchMyCategories = async () => {
  const { data } = await api.get("/tutor/categories");
  return data.categories;
};

export const fetchMyCourses = async (params) => {
  const { data } = await api.get("/tutor/courses", { params });
  return data; // { courses, total, page, hasMore }
};

export const createCourse = async (payload) => {
  const { data } = await api.post("/tutor/courses", payload);
  return data.course;
};

export const updateCourse = async (id, payload) => {
  const { data } = await api.patch(`/tutor/courses/${id}`, payload);
  return data.course;
};

export const submitCourse = async (id) => {
  const { data } = await api.post(`/tutor/courses/${id}/submit`);
  return data.course;
};

export const uploadThumbnail = async (id, file) => {
  const form = new FormData();
  form.append("image", file);
  const { data } = await api.put(`/tutor/courses/${id}/thumbnail`, form);
  return data.course;
};

export const deleteCourse = async (id) => {
  await api.delete(`/tutor/courses/${id}`);
};