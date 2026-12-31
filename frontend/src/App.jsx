import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { restoreSession } from "./features/auth/authApi";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import ForgotPasswordPage from "./features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "./features/auth/pages/ResetPasswordPage";
import Landing from "./pages/Landing";
import AdminLayout from "./features/admin/AdminLayout";
import AdminDashboard from "./features/admin/AdminDashboard";
import AdminCategories from "./features/admin/AdminCategories";
import AdminUsers from "./features/admin/AdminUsers";
import AdminTutors from "./features/admin/AdminTutors";
import { Link, Route, Routes } from "react-router-dom";
import TutorLayout from "./features/tutor/TutorLayout";
import TutorCourses from "./features/tutor/TutorCourses";
import CurriculumBuilder from "./features/tutor/CurriculumBuilder";
import AdminCourses from "./features/admin/AdminCourses";
import AdminCourseApprovals from "./features/admin/AdminCourseApprovals";
import TutorDashboard from "./features/tutor/TutorDashboard";
import StudentLayout from "./features/student/StudentLayout";
import StudentHome from "./features/student/StudentHome";
import MyLearning from "./features/student/MyLearning";
import LessonPlayer from "./features/student/LessonPlayer";
import TutorStudents from "./features/tutor/TutorStudents";
import CourseDetail from "./features/student/CourseDetail";
import TutorReviews from "./features/tutor/TutorReviews";
import TutorQuiz from "./features/tutor/TutorQuiz";
import QuizPage from "./features/student/QuizPage";
import ChatProvider from "./features/chat/ChatProvider";
import ChatPage from "./features/chat/ChatPage";
import ProfilePage from "./features/profile/ProfilePage";
import Wishlist from "./features/student/Wishlist";
import AdminCoupons from "./features/admin/AdminCoupons";
import Checkout from "./features/student/Checkout";
import Receipt from "./features/student/Receipt";
import PurchaseHistory from "./features/student/PurchaseHistory";

// function Landing() {
//   return (
//     <div className="p-8">
//       <h1 className="font-display text-3xl font-bold text-forest">
//         Landing (Day 6)
//       </h1>
//       <div className="mt-4 flex gap-4 text-sm font-semibold text-primary">
//         <Link to="/login">Log in</Link>
//         <Link to="/register">Start Learning</Link>
//         <Link to="/teach/login">Teach on Lumora</Link>
//       </div>
//     </div>
//   );
// }

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="font-display text-4xl font-bold text-forest">
        Page not found
      </h1>
      <Link to="/" className="font-semibold text-primary">
        Back to home
      </Link>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const isAuthChecked = useSelector((state) => state.auth.isAuthChecked);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  // If the browser restores a cached page (Back after leaving the site), reload it
  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  if (!isAuthChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">
        Loading…
      </div>
    );
  }

  return (
    <ChatProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/" element={<Landing />} />

        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route element={<PublicRoute prefer="tutor" />}>
          <Route path="/teach/login" element={<LoginPage variant="tutor" />} />

          <Route
            path="/teach/register"
            element={<RegisterPage variant="tutor" />}
          />
        </Route>

        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute roles={["student"]} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentHome />} />
            <Route path="learning" element={<MyLearning />} />
            <Route path="learn/:courseId" element={<LessonPlayer />} />
            <Route
              path="learn/:courseId/:lessonId"
              element={<LessonPlayer />}
            />
            <Route path="courses/:courseId" element={<CourseDetail />} />
            <Route path="learn/:courseId/quiz" element={<QuizPage />} />
            <Route path="doubts" element={<ChatPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="checkout/:courseId" element={<Checkout />} />
            <Route path="receipt/:paymentId" element={<Receipt />} />
            <Route path="purchases" element={<PurchaseHistory />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={["tutor"]} />}>
          <Route path="/tutor" element={<TutorLayout />}>
            <Route index element={<TutorDashboard />} />
            <Route path="courses" element={<TutorCourses />} />
            <Route
              path="courses/:courseId/curriculum"
              element={<CurriculumBuilder />}
            />
            <Route path="students" element={<TutorStudents />} />
            <Route path="reviews" element={<TutorReviews />} />
            <Route path="courses/:courseId/quiz" element={<TutorQuiz />} />
            <Route path="doubts" element={<ChatPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="tutors" element={<AdminTutors />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="approvals" element={<AdminCourseApprovals />} />
            <Route path="settings" element={<ProfilePage />} />
            <Route path="coupons" element={<AdminCoupons />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </ChatProvider>
  );
}
