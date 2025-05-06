"use client";

import { useState, useEffect } from 'react';
import { Title, Text, Button, Loader, Alert, Stack, Paper, Group, Radio, Container } from '@mantine/core';
import { useParams } from 'next/navigation';
import { IconAlertCircle } from '@tabler/icons-react';
import { fetchSurveys, Survey, Survey_Questions, submitResponse, fetchQuestionsForSurvey } from '@/services/api';

export default function SurveyPage() {
  const params = useParams();
  const surveyName = params?.name ? decodeURIComponent(params.name as string) : null;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Survey_Questions[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!surveyName) {
      setError("Survey name not found in URL.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const surveys = await fetchSurveys();
        const foundSurvey = surveys.find(s => s.name === surveyName);
        if (!foundSurvey) {
          throw new Error(`Survey "${surveyName}" not found`);
        }
        setSurvey(foundSurvey);

        const surveyQuestions = await fetchQuestionsForSurvey(foundSurvey._id);
        setQuestions(surveyQuestions);
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to fetch survey: ${surveyName}`);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [surveyName]);

  const handleResponseChange = (questionId: string, value: number) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    if (!survey) return;

    const unansweredQuestions = questions.filter(q => !responses[q._id]);
    if (unansweredQuestions.length > 0) {
      setError('Please answer all questions before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      for (const [questionId, answer] of Object.entries(responses)) {
        await submitResponse({
          surveyId: survey._id,
          surveyName: survey.name,
          questionId,
          answer
        });
      }
      alert('Responses submitted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit responses');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question: Survey_Questions) => {
    if (question.type === 'likert') {
      const minLabel = question.scaleLabels?.min;
      const maxLabel = question.scaleLabels?.max;

      return (
        <Paper 
          key={question._id} 
          shadow="sm" 
          p="xl" 
          radius="xs" 
          withBorder
          style={{ 
            transition: 'transform 0.2s ease',
            ':hover': {
              transform: 'translateY(-2px)'
            }
          }}
        >
          <Stack gap="xl">
            <Stack gap="xs">
              <Title order={3} ta="center" fw={500} style={{ 
                letterSpacing: '0.3px',
              }}>
                {question.text}
              </Title>
              {question.description && (
                <Text size="lg" c="dimmed" ta="center" style={{ lineHeight: 1.6 }}>
                  {question.description}
                </Text>
              )}
            </Stack>
            
            <Group mt="md" align="center" justify="center" gap="xl">
              <Text size="sm" c="dimmed" style={{ minWidth: '80px' }}>
                {minLabel || 'Very Low'}
              </Text>
              <Group gap="xs">
                {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                  <Button
                    key={value}
                    variant={responses[question._id] === value ? "filled" : "outline"}
                    color={responses[question._id] === value ? "dark" : "gray"}
                    onClick={() => handleResponseChange(question._id, value)}
                    size="md"
                    radius="xs"
                    style={{
                      minWidth: '40px',
                      transition: 'all 0.2s ease',
                      ':hover': {
                        transform: 'scale(1.05)'
                      }
                    }}
                  >
                    {value}
                  </Button>
                ))}
              </Group>
              <Text size="sm" c="dimmed" style={{ minWidth: '80px' }}>
                {maxLabel || 'Very High'}
              </Text>
            </Group>
          </Stack>
        </Paper>
      );
    } else if (question.type === 'agree-disagree') {
      return (
        <Paper 
          key={question._id} 
          shadow="sm" 
          p="xl" 
          radius="md" 
          withBorder
          style={{ 
            transition: 'transform 0.2s ease',
            ':hover': {
              transform: 'translateY(-2px)'
            }
          }}
        >
          <Stack gap="xl">
            <Stack gap="xs">
              <Title order={3} ta="center" fw={500} style={{ 
                letterSpacing: '0.3px',
                lineHeight: 1.4
              }}>
                {question.text}
              </Title>
              {question.description && (
                <Text size="lg" c="dimmed" ta="center" style={{ lineHeight: 1.6 }}>
                  {question.description}
                </Text>
              )}
            </Stack>
            <Radio.Group
              value={responses[question._id]?.toString() || ''}
              onChange={(value) => handleResponseChange(question._id, parseInt(value))}
            >
              <Group mt="xs" justify="center" gap="xl">
                <Radio 
                  value="1" 
                  label="Disagree" 
                  size="md"
                  style={{ cursor: 'pointer' }}
                />
                <Radio 
                  value="2" 
                  label="Agree" 
                  size="md"
                  style={{ cursor: 'pointer' }}
                />
              </Group>
            </Radio.Group>
          </Stack>
        </Paper>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Container size="md" py="xl">
        <Stack align="center" justify="center" h="70vh">
          <Loader size="xl" />
          <Text size="lg" c="dimmed">Loading survey...</Text>
        </Stack>
      </Container>
    );
  }

  if (error) {
    return (
      <Container size="md" py="xl">
        <Stack align="center" justify="center" h="70vh">
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error" 
            color="red" 
            radius="md"
            w="100%"
            maw={600}
          >
            {error}
          </Alert>
        </Stack>
      </Container>
    );
  }

  if (!survey) {
    return (
      <Container size="md" py="xl">
        <Stack align="center" justify="center" h="70vh">
          <Alert 
            color="yellow" 
            title="Not Found" 
            w="100%"
            maw={600}
          >
            Survey not found
          </Alert>
        </Stack>
      </Container>
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="xl" style={{ minHeight: 'calc(100vh - 4rem)', justifyContent: 'space-between' }}>
        <Stack gap="xl">
          <Stack gap="md" align="center">
            <Title order={1} ta="center" fw={600} style={{ 
              letterSpacing: '-0.5px',
              fontSize: '2.5rem',
              lineHeight: 1.2
            }}>
              {survey.name}
            </Title>
            {survey.instructions && (
              <Text size="xl" c="dimmed" ta="center" style={{ lineHeight: 1.6, maxWidth: '800px' }}>
                {survey.instructions}
              </Text>
            )}
          </Stack>

          <Stack gap="xl">
            {questions.map(renderQuestion)}
          </Stack>
        </Stack>

        <Group justify="center" mt="xl" mb="xl">
          <Button
            variant='outline'
            color='grey'
            size="lg"
            radius="xs"
            onClick={handleSubmit}
            loading={submitting}
            disabled={submitting || questions.some(q => !responses[q._id])}
            style={{
              minWidth: '200px',
              transition: 'all 0.2s ease',
              ':hover': {
                transform: 'translateY(-2px)'
              }
            }}
          >
            Submit Responses
          </Button>
        </Group>
      </Stack>
    </Container>
  );
}