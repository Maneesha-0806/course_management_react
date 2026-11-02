import { useEffect, useState } from "react";
import apiClient from "../services/apiClient";

function ProgressUpdater({ item, onUpdate }) {
  const [completed, setCompleted] = useState(String(item.completedLessons));

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = Number(completed);
    if (!Number.isInteger(value) || value < 0 || value > item.totalLessons) {
      alert("Enter a valid number of completed lessons");
      return;
    }
    onUpdate(item.course._id, value, item.totalLessons);
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "10px" }}>
      <label>
        Completed Lessons:{" "}
        <input
          type="number"
          min="0"
          max={item.totalLessons}
          step="1"
          value={completed}
          onChange={(event) => setCompleted(event.target.value)}
          required
        />
      </label>
      <button type="submit" style={{ marginLeft: "10px" }}>
        Update Progress
      </button>
    </form>
  );
}

function MyLearningProgress() {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProgress() {
      try {
        const response = await apiClient.get("/progress/my-progress");
        setProgress(response.data.progress || []);
      // eslint-disable-next-line no-unused-vars
      } catch (err) {
        setError("Unable to load learning progress");
      } finally {
        setLoading(false);
      }
    }
    fetchProgress();
  }, []);

  const handleUpdateProgress = async (courseId, completedLessons, totalLessons) => {
    try {
      const response = await apiClient.put("/progress", {
        courseId,
        completedLessons: Number(completedLessons),
        totalLessons: Number(totalLessons)
      });
      const updatedProgress = response.data.progress;
      setProgress((previous) =>
        previous.map((item) =>
          item.course?._id === courseId
            ? {
                ...item,
                completedLessons: updatedProgress.completedLessons,
                totalLessons: updatedProgress.totalLessons,
                progressPercentage: updatedProgress.progressPercentage
              }
            : item
        )
      );
      alert("Learning progress updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update learning progress");
    }
  };

  if (loading) return <p>Loading learning progress...</p>;
  if (error) return <p>{error}</p>;

  // Calculations for Activity 9 Summary Cards
  const totalCourses = progress.length;
  const completedCourses = progress.filter((item) => item.progressPercentage === 100).length;
  const averageProgress =
    totalCourses > 0
      ? Math.round(
          progress.reduce((sum, item) => sum + item.progressPercentage, 0) / totalCourses
        )
      : 0;

  return (
    <div style={{ padding: "20px" }}>
      <h2>My Learning Progress</h2>

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "24px" }}>
        <div style={{ flex: 1, padding: "16px", border: "1px solid #ddd", borderRadius: "8px", textAlign: "center" }}>
          <h3>Total Courses</h3>
          <h2>{totalCourses}</h2>
        </div>
        <div style={{ flex: 1, padding: "16px", border: "1px solid #ddd", borderRadius: "8px", textAlign: "center" }}>
          <h3>Completed Courses</h3>
          <h2>{completedCourses}</h2>
        </div>
        <div style={{ flex: 1, padding: "16px", border: "1px solid #ddd", borderRadius: "8px", textAlign: "center" }}>
          <h3>Average Progress</h3>
          <h2>{averageProgress}%</h2>
        </div>
      </div>

      {progress.length === 0 ? (
        <p>No learning progress recorded yet.</p>
      ) : (
        progress.map((item) => (
          <div
            key={item._id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "16px"
            }}
          >
            <h3>{item.course?.title || "Course unavailable"}</h3>
            <p>
              Completed: {item.completedLessons} / {item.totalLessons} lessons
            </p>
            <progress value={item.progressPercentage} max="100" style={{ width: "100%" }} />
            <p>{item.progressPercentage}% Completed</p>
            <p>
              Status: <strong>{item.progressPercentage === 100 ? "Completed" : "In Progress"}</strong>
            </p>

            {item.course && item.progressPercentage < 100 && (
              <ProgressUpdater item={item} onUpdate={handleUpdateProgress} />
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default MyLearningProgress;