import api from "../../api/axios";

export const fetchAdminCourses = async (params) => {
  const { data } = await api.get("/admin/courses", { params });
  return data; // { courses, total, page, hasMore }
};

export const fetchCourseStats = async () => {
  const { data } = await api.get("/admin/courses/stats");
  return data.stats; // { pending, approved, rejected }
};

export const approveCourse = async (id) => {
  const { data } = await api.patch(`/admin/courses/${id}/approve`);
  return data.course;
};

export const rejectCourse = async (id, reason) => {
  const { data } = await api.patch(`/admin/courses/${id}/reject`, { reason });
  return data.course;
};