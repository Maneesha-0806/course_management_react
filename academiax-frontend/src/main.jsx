import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CourseProvider } from "./context/CourseContext";
import { EnrollmentProvider } from "./context/EnrollmentContext";
import { SubmissionProvider } from "./context/SubmissionContext";
import { NotificationProvider } from "./context/NotificationContext";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <CourseProvider>
        <EnrollmentProvider>
          <SubmissionProvider>
            <NotificationProvider>
              <App />
            </NotificationProvider>
          </SubmissionProvider>
        </EnrollmentProvider>
      </CourseProvider>
    </AuthProvider>
  </BrowserRouter>
);