import api from "../../api/axios";

export const enrollInCourse = async (courseId) => {
  const { data } = await api.post("/student/enrollments", { courseId });
  return data.enrollment;
};

export const fetchMyEnrollments = async () => {
  const { data } = await api.get("/student/enrollments");
  return data.enrollments;
};