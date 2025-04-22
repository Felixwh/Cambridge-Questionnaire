"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Import useRouter for navigation
import { Container, Title, Text, Card, Badge, Group, Button, SimpleGrid, Loader, Alert, Stack } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react'; // Example icon
import { fetchQuestionnaires, Questionnaire } from '@/services/api';

// --- Backend Status Component (Example Structure) ---
function BackendStatus() {
  // In a real app, you might fetch this status or determine it differently
  const isConnected = true; // Placeholder
  const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'N/A';

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder mb="xl" maw={300}>
      <Title order={2} ta="center" mb="md">Backend Status</Title>
      <Group justify="center" mb="sm">
        <Badge color={isConnected ? 'green' : 'red'} size="md" radius="xl">
          {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
        </Badge>
      </Group>
      {isConnected && (
        <Text ta="center" c="dimmed" size="sm">
          Welcome to the Questionnaire API!
        </Text>
      )}
      <Text ta="center" c="dimmed" size="xs" mt="xs">
        Backend URL: {backendUrl.replace('/api', '')} {/* Display base URL */}
      </Text>
    </Card>
  );
}

// --- Main Home Page Component ---
export default function Home() {
  const router = useRouter(); // Initialize router
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchQuestionnaires();
        setQuestionnaires(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch questionnaires');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Navigation handler
  const handleQuestionnaireClick = (id: string) => {
    router.push(`/questionnaires/${id}`); // Navigate to the dynamic route
  };

  return (
    <Container size="md" py="xl">
      <Title order={1} ta="center" mb="xl">
        Questionnaire Admin Dashboard
      </Title>

      <BackendStatus />

      <Title order={3} mb="lg">Available Questionnaires</Title>

      {loading && <Group justify="center"><Loader /></Group>}

      {error && (
        <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" radius="md">
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <>
          {questionnaires.length > 0 ? (
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
              {questionnaires.map((q) => (
                <Card key={q._id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack justify="space-between" h="100%">
                    <div>
                      <Text fw={500} size="lg" mb="xs">{q.name}</Text>
                      {q.description && (
                        <Text size="sm" c="dimmed" lineClamp={3}>
                          {q.description}
                        </Text>
                      )}
                    </div>
                    <Button
                      variant="light"
                      color="blue"
                      fullWidth
                      mt="md"
                      radius="md"
                      onClick={() => handleQuestionnaireClick(q._id)}
                    >
                      View Questions
                    </Button>
                  </Stack>
                </Card>
              ))}
            </SimpleGrid>
          ) : (
            <Text>No questionnaires found.</Text>
          )}
        </>
      )}
    </Container>
  );
}
