import { Badge, Group, Loader, Paper, Text, Title } from '@mantine/core';

type BackendStatusProps = {
  status: 'loading' | 'connected' | 'error';
  message: string;
  backendUrl: string;
};

const getStatusBadge = (status: BackendStatusProps['status']) => {
  switch (status) {
    case 'loading':
      return <Badge color="yellow" leftSection={<Loader size="xs" />} >Connecting...</Badge>;
    case 'connected':
      return <Badge color="green">Connected</Badge>;
    case 'error':
      return <Badge color="red">Connection failed</Badge>;
    default:
      return null;
  }
};

export default function BackendStatus({ status, message, backendUrl }: BackendStatusProps) {
  return (
    <Paper shadow="xs" p="lg" radius="md" withBorder style={{ textAlign: 'center' }}>
      <Title order={2} mb="md">Backend Status</Title>
      <Group justify="center" mb="xs">
        {getStatusBadge(status)}
      </Group>
      {message && <Text size="sm" c="dimmed">{message}</Text>}
      <Text size="xs" c="dimmed" mt="md">
        Backend URL: {backendUrl}
      </Text>
    </Paper>
  );
} 