import { createContext, useContext, useState, useEffect } from "react";
import apiClient from "../services/apiClient";
import { AuthContext } from "./AuthContext";

const EnrollmentContext = createContext(null);

export function EnrollmentProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Whenever the logged-in user changes, fetch their specific enrollments
  useEffect(() => {
    if (user && user.role === 'student') {
      // eslint-disable-next-line react-hooks/immutability
      fetchUserEnrollments(user.id);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEnrollments([]);
      setLoading(false);
    }
  }, [user]);

  async function fetchUserEnrollments() {
    try {
      setLoading(true);
      const [enrollmentsResponse, progressResponse] = await Promise.all([
        apiClient.get("/enrollments/my-courses"),
        apiClient.get("/progress/my-progress")
      ]);
      const progressByCourse = new Map(
        (progressResponse.data.progress || []).map((item) => [
          String(item.course?._id || item.course),
          item
        ])
      );
      setEnrollments((enrollmentsResponse.data.enrollments || []).map((enrollment) => {
        const courseId = String(enrollment.course?._id || enrollment.course);
        const progress = progressByCourse.get(courseId);
        return {
          ...enrollment,
          progress: progress?.progressPercentage || 0,
          progressRecord: progress || null
        };
      }));
    } catch (error) {
      console.error("Failed to fetch enrollments:", error);
    } finally {
      setLoading(false);
    }
  }

  // We will use this function later when a student clicks "Enroll Now"
  async function enrollInCourse(courseId) {
    if (!user || user.role !== 'student') return null;

    const existingEnrollment = enrollments.find((enrollment) => (
      String(enrollment.course?._id || enrollment.course?.id) === String(courseId)
    ));
    if (existingEnrollment) return existingEnrollment;

    const response = await apiClient.post("/enrollments", { courseId });
    setEnrollments((prev) => [...prev, response.data.enrollment]);
    return response.data.enrollment;
  }

  async function updateEnrollmentProgress(courseId, completedLessons, totalLessons) {
    try {
      const response = await apiClient.put("/progress", {
        courseId,
        completedLessons,
        totalLessons
      });
      const progress = response.data.progress;
      setEnrollments((prev) => prev.map((enrollment) => (
        String(enrollment.course?._id || enrollment.course) === String(courseId)
          ? {
              ...enrollment,
              progress: progress.progressPercentage,
              progressRecord: progress,
              status: progress.progressPercentage === 100 ? "completed" : enrollment.status
            }
          : enrollment
      )));
      return progress;
    } catch (error) {
      console.error("Failed to update progress:", error);
    }
  }

  return (
      <EnrollmentContext.Provider value={{ enrollments, loading, enrollInCourse, updateEnrollmentProgress }}>
           {children}
      </EnrollmentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEnrollments() {
  return useContext(EnrollmentContext);
}