import { Container } from "react-bootstrap";
import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./Pages/LoginPage.jsx";
import SignupPage from "./Pages/SignupPage.jsx";
import ForgotPasswordPage from "./Pages/ForgotPasswordPage.jsx";
import EmployeesPage from "./Pages/EmployeesPage.jsx";
import ProjectsPage from "./Pages/ProjectsPage.jsx";
import ProjectManagersPage from "./Pages/ProjectManagersPage.jsx";
import ProjectMembersPage from "./Pages/ProjectMembersPage.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";


export default function App() {
  return (

        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgotpassword" element={<ForgotPasswordPage />} />
          <Route path="/forgot-password" element={<Navigate to="/forgotpassword" replace />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="*"
              element={
                <Container className="pb-5">
                  <Routes>
                    <Route path="/employees" element={<EmployeesPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/project-managers" element={<ProjectManagersPage />} />
                    <Route path="/project-members" element={<ProjectMembersPage />} />
                    <Route path="*" element={<Navigate to="/projects" replace />} />
                  </Routes>
                </Container>
              }
            />
          </Route>
        </Routes>
  
 
  
  );
}