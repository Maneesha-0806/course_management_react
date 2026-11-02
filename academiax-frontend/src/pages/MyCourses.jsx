import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box, Grid, Heading, Text, Card, CardBody,
  Badge, Button, Flex, VStack, Spinner
} from '@chakra-ui/react';
import apiClient from '../services/apiClient';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchMyCourses() {
      try {
        const response = await apiClient.get('/enrollments/my-courses');
        setEnrollments(response.data.enrollments || []);
      } catch (requestError) {
        console.error('Failed to load enrolled courses:', requestError);
        setError('Unable to load enrolled courses');
      } finally {
        setLoading(false);
      }
    }

    fetchMyCourses();
  }, []);

  const handleUnenroll = async (courseId) => {
    if (!window.confirm('Are you sure you want to unenroll from this course?')) {
      return;
    }

    try {
      await apiClient.delete(`/enrollments/${courseId}`);
      setEnrollments((previous) => previous.filter(
        (enrollment) => String(enrollment.course?._id || enrollment.course?.id) !== String(courseId)
      ));
      alert('Successfully unenrolled from the course!');
    } catch (requestError) {
      alert(
        requestError.response?.data?.message ||
        'Unable to unenroll from this course'
      );
    }
  };

  if (loading) {
    return (
      <Flex justify="center" align="center" minH="50vh">
        <Spinner size="xl" color="blue.500" />
        <Text ml={4}>Loading your learning profile...</Text>
      </Flex>
    );
  }

  if (error) {
    return (
      <Box maxW="container.xl" mx="auto" py={10} px={4} textAlign="center">
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  return (
    <Box maxW="container.xl" mx="auto" py={10} px={4}>
      <Heading mb={2} color="gray.800">My Courses</Heading>
      <Text color="gray.500" mb={8}>Track your progress and continue learning.</Text>

      {enrollments.length > 0 ? (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={6}>
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            const courseId = course?._id || course?.id;
            const courseTitle = course?.title || course?.courseName || 'Course unavailable';

            return (
              <Card key={enrollment._id} shadow="sm" borderTop="4px solid" borderColor="teal.400">
                <CardBody>
                  <VStack align="stretch" spacing={4}>
                    <Flex justify="space-between" align="flex-start">
                      <Badge colorScheme={enrollment.status === 'completed' ? 'green' : 'blue'}>
                        {enrollment.status || 'active'}
                      </Badge>
                      <Text fontSize="sm" color="gray.500">
                        {enrollment.enrolledAt
                          ? new Date(enrollment.enrolledAt).toLocaleDateString()
                          : 'Recently enrolled'}
                      </Text>
                    </Flex>

                    <Box>
                      <Text fontSize="sm" color="gray.500" mb={1}>{course?.category || 'General'}</Text>
                      <Heading size="md" color="gray.800" noOfLines={2}>
                        {courseTitle}
                      </Heading>
                    </Box>

                    <Button
                      as={RouterLink}
                      to={courseId ? `/learning/${courseId}` : '/my-courses'}
                      colorScheme="teal"
                      size="sm"
                      isDisabled={!courseId}
                    >
                      Continue Learning
                    </Button>
                    <Button
                      onClick={() => handleUnenroll(courseId)}
                      isDisabled={!courseId}
                      variant="outline"
                      colorScheme="red"
                      size="sm"
                    >
                      Unenroll
                    </Button>
                  </VStack>
                </CardBody>
              </Card>
            );
          })}
        </Grid>
      ) : (
        <Box textAlign="center" py={10} bg="gray.50" borderRadius="md">
          <Text color="gray.500" mb={4}>You haven't enrolled in any courses yet.</Text>
          <Button as={RouterLink} to="/courses" colorScheme="blue">
            Browse Catalog
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default MyCourses;
