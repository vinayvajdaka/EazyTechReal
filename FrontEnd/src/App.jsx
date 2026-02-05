import { Routes, Route, useLocation } from "react-router-dom";
import { useState } from "react";

import PublicLayout from "./Layouts/PublicLayout";
import AdminLayout from "./Layouts/AdminLayout";
import IntroOverlay from "./components/IntoOverlay";

import Home from "./pages/website/Home";
import NotFound from "./pages/NotFound";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashBoard from "./pages/admin/AdminDashBoard";
import Users from "./pages/admin/Users";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CreateUsers from "./pages/admin/CreateUsers";
import CreateStudent from "./pages/admin/CreateStudent";
import CreateAdmin from "./pages/admin/CreateAdmin";
import CreateParent from "./pages/admin/CreateParent";
import CreateTeacher from "./pages/admin/CreateTeacher";
import Streams from "./pages/admin/Streams";
import Standard from "./pages/admin/Standard"
import CreateStandard from "./pages/admin/CreateStandard";
import CreateSubject from "./pages/admin/CreateSubject";
import Subjects from "./pages/admin/Subjects";
import CreateBatch from "./pages/admin/CreateBatch";
import Batches from "./pages/admin/Batches";
import UpdateUser from "./pages/admin/UpdateUser";
import TimetablePage from "./pages/admin/TimetablePage";
import CreateTimetable from "./pages/admin/CreateTimetable";
import AdminProfile from "./pages/admin/AdminProfile";
import EditAdminProfile from "./pages/admin/EditAdminProfile";
import UserDetails from "./pages/admin/UserDetails";
import Inbox from "./pages/admin/Inbox";
import InboxDetails from "./pages/admin/InboxDetails";
import BatchStudents from "./pages/admin/BtachStudent";
import AssignStudents from "./pages/admin/AssignStudents"
import AdminNotes from "./pages/admin/AdminNotes";
import ReportDetails from "./pages/admin/ReportDetails"
import ForgotDetails from "./pages/admin/ForgotDetails";
import AdminQuizzes from "./pages/admin/quizzes/AdminQuizzes";
import AdminQuizDetail from "./pages/admin/quizzes/AdminQuizDetail";
import AdminQuizAttemptDetail from "./pages/admin/quizzes/AdminQuizAttemptDetail";
import AdminChangePassword from "./pages/admin/AdminChangePassword";
import LeaderBoard from "./pages/admin/LeaderBoard/LeaderBoard";
import AdminAttendance from "./pages/admin/attendance/AdminAttendance";
import AdminAttendanceDetail from "./pages/admin/attendance/AdminAttendanceDetail";
import Fees from "./pages/admin/Fees/fees";
import CreateFeesStructure from "./pages/admin/Fees/CreateFeesStructure";
import EditFeesStructure from "./pages/admin/Fees/EditFeesStructure";
import FeesStructureStudents from "./pages/admin/Fees/FeesStructureStudents";
import StudentFeeDetails from "./pages/admin/Fees/StudentFeesDetails";

const App = () => {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [introDone, setIntroDone] = useState(false);

  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        limit={2}
        theme="dark"
        style={{zIndex:999999}}
      />

      {/* INTRO */}
      {isHome && !introDone && (
        <IntroOverlay onFinish={() => setIntroDone(true)} />
      )}

      {/* WEBSITE (RENDER ONLY AFTER INTRO) */}
      {(!isHome || introDone) && (
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
          </Route>

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashBoard />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/users/:id" element={<UserDetails />} />
            <Route path="/admin/users/update/:id" element={<UpdateUser />} />
            <Route path="/admin/users/create" element={<CreateUsers />} />
            <Route
              path="/admin/users/create/student"
              element={<CreateStudent />}
            />

            <Route path="/admin/users/create/admin" element={<CreateAdmin />} />
            <Route
              path="/admin/users/create/parent"
              element={<CreateParent />}
            />

            <Route
              path="/admin/users/create/teacher"
              element={<CreateTeacher />}
            />
          
            <Route path="/admin/academics/streams" element={<Streams />} />

            <Route path="/admin/academics/standards" element={<Standard />} />
             <Route
  path="/admin/academics/standards/create"
  element={<CreateStandard />}
/>
            <Route
  path="/admin/academics/subjects/create"
  element={<CreateSubject />}
/>

<Route
  path="/admin/academics/subjects"
  element={<Subjects />}
/>

<Route path="/admin/fees" element={<Fees />} />
<Route path="/admin/fees/edit/:id" element={<EditFeesStructure />} />
<Route path="/admin/fees/create" element={<CreateFeesStructure />} />
<Route
  path="/admin/fees/:id/students"
  element={<FeesStructureStudents />}
/>

<Route
  path="/admin/fees/student/:studentFeeId"
  element={<StudentFeeDetails />}
/>

<Route
  path="/admin/academics/batches/create"
  element={<CreateBatch />}
/>

<Route
  path="/admin/academics/batches"
  element={<Batches />}
/>

<Route
  path="/admin/academics/batches/:id"
  element={<BatchStudents/>}
/>
<Route
  path="/admin/academics/batches/:id/assign"
  element={<AssignStudents/>}
/>


            



<Route
  path="/admin/academics/subjects/create"
  element={<CreateSubject />}
/>

<Route
  path="/admin/academics/timetable"
  element={<TimetablePage />}
/>
<Route
  path="/admin/academics/timetable/create"
  element={<CreateTimetable />}
/>
<Route
  path="/admin/academics/notes"
  element={<AdminNotes />}
/>

<Route
  path="/admin/academics/quizzes"
  element={<AdminQuizzes/>}
/>

<Route
  path="/admin/academics/quizzes/:quizId"
  element={<AdminQuizDetail/>}
/>
<Route
  path="/admin/academics/quizzes/attempt/:attemptId"
  element={<AdminQuizAttemptDetail/>}
/>
<Route
  path="/admin/academics/leaderboard"
  element={<LeaderBoard/>}
/>
<Route
  path="/admin/academics/attendance"
  element={<AdminAttendance/>}
/>
<Route
  path="/admin/academics/attendance/:studentId"
  element={<AdminAttendanceDetail/>}
/>

<Route path="/admin/profile" element={<AdminProfile />} />
<Route path="/admin/profile/change-password" element={<AdminChangePassword />} />
<Route path="/admin/profile/edit" element={<EditAdminProfile />} />
<Route path="/admin/inbox" element={<Inbox />} />
<Route path="/admin/inbox/inquiry/:id" element={<InboxDetails />} />
<Route path="/admin/inbox/report/:id" element={<ReportDetails />} />
<Route path="/admin/inbox/forgot/:id" element={<ForgotDetails />} />







          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
    </>
  );
};

export default App;
