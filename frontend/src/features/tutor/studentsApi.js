import api from "../../api/axios";

export const fetchMyStudents = async (params) => {
  const { data } = await api.get("/tutor/students", { params });
  return data; // { students, courses, total, page, hasMore }
};