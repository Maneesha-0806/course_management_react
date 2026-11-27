/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import { AuthContext } from './AuthContext';

const SubmissionContext = createContext(null);

export const SubmissionProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const endpoint = user.role === 'student' ? '/submissions/my-submissions' : '/submissions';
        const response = await apiClient.get(endpoint);
        setSubmissions(response.data.submissions || []);
        setError('');
      } catch (requestError) {
        console.error('Failed to fetch submissions:', requestError);
        setError('Unable to load submissions.');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [user]);

  const addSubmission = async ({ courseId, assignmentTitle, content }) => {
    try {
      const response = await apiClient.post('/submissions', {
        courseId,
        assignmentTitle,
        content
      });
      setSubmissions((previous) => [response.data.submission, ...previous]);
      return { success: true };
    } catch (requestError) {
      console.error('Failed to add submission:', requestError);
      return {
        success: false,
        message: requestError.response?.data?.message || 'Unable to submit assignment.'
      };
    }
  };

  const gradeSubmission = async (id, { grade, feedback }) => {
    try {
      const response = await apiClient.patch(`/submissions/${id}/grade`, { grade, feedback });
      setSubmissions((previous) => previous.map((submission) => (
        submission._id === id ? response.data.submission : submission
      )));
      return { success: true };
    } catch (requestError) {
      console.error('Failed to grade submission:', requestError);
      return {
        success: false,
        message: requestError.response?.data?.message || 'Unable to grade submission.'
      };
    }
  };

  return (
    <SubmissionContext.Provider value={{ submissions, loading, error, addSubmission, gradeSubmission }}>
      {children}
    </SubmissionContext.Provider>
  );
};

export const useSubmissions = () => useContext(SubmissionContext);
