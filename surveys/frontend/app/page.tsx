"use client";

import { useState, useEffect } from 'react';
import { Container, Title, Stack, Paper, Text, Button, SimpleGrid, Loader, Alert } from '@mantine/core';
import { fetchSurveys, Survey } from '@/services/api';
import { IconAlertCircle } from '@tabler/icons-react';

export default function HomePage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSurveys = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchSurveys();
        setSurveys(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch surveys');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadSurveys();
  }, []);

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl" style={{ minHeight: 'calc(100vh - 4rem)' }}>
        <Stack gap="md" align="center">
          <Title order={1} ta="center" fw={600} style={{ 
            letterSpacing: '-0.5px',
            fontSize: '2.5rem',
            lineHeight: 1.2
          }}>
            Available Surveys
          </Title>
          <Text size="xl" c="dimmed" ta="center" style={{ lineHeight: 1.6, maxWidth: '800px' }}>
            Select a survey to begin
          </Text>
        </Stack>

        {loading && (
          <Stack align="center" justify="center" h="50vh">
            <Loader size="xl" />
            <Text size="lg" c="dimmed">Loading surveys...</Text>
          </Stack>
        )}

        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error" 
            color="red" 
            radius="md"
            w="100%"
            maw={600}
            mx="auto"
          >
            {error}
          </Alert>
        )}

        {!loading && !error && surveys.length === 0 && (
          <Text ta="center" size="xl" c="dimmed">No surveys available at the moment.</Text>
        )}

        {!loading && !error && surveys.length > 0 && (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="xl">
            {surveys.map((survey) => (
              <Paper 
                key={survey._id} 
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
                <Stack gap="md" h="100%">
                  <Stack gap="xs">
                    <Title order={3} ta="center" fw={500} style={{ letterSpacing: '-0.5px' }}>
                      {survey.name}
                    </Title>
                    {survey.description && (
                      <Text size="sm" c="dimmed" ta="center" style={{ lineHeight: 1.6 }}>
                        {survey.description}
                      </Text>
                    )}
                  </Stack>
                  <Button
                    component="a"
                    href={`/${encodeURIComponent(survey.name)}`}
                    variant="light"
                    fullWidth
                    mt="auto"
                    style={{
                      transition: 'all 0.2s ease',
                      ':hover': {
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    View Survey
                  </Button>
                </Stack>
              </Paper>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  );
}
