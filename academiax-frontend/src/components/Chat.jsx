import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Box, Button, Flex, Input, Stack, Text, Textarea } from '@chakra-ui/react';
import apiClient from '../services/apiClient';
import { createSocket } from '../services/socketClient';

function Chat() {
  const [recipient, setRecipient] = useState('');
  const [content, setContent] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const recipientRef = useRef('');

  useEffect(() => {
    recipientRef.current = recipient.trim();
  }, [recipient]);

  // One socket for the lifetime of the component.
  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError('');
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (err) => {
      setConnected(false);
      setError(err.message || 'Unable to connect to chat');
    });
    socket.on('message:received', (message) => {
      // Only show messages belonging to the open conversation.
      if (String(message.sender) !== recipientRef.current) return;
      setMessages((previous) =>
        previous.some((item) => item._id === message._id) ? previous : [...previous, message]
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const loadConversation = useCallback(async () => {
    try {
      const response = await apiClient.get(`/messages/${recipient.trim()}`);
      setMessages(response.data.messages || []);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load conversation');
    }
  }, [recipient]);

  const handleRecipientChange = (event) => {
    setRecipient(event.target.value);
    setMessages([]); // reset when switching conversations
  };

  const sendMessage = () => {
    const socket = socketRef.current;
    if (!socket || !connected) return;
    socket.emit('message:send', { recipient: recipient.trim(), content }, (result) => {
      if (!result?.success) {
        setError(result?.message || 'Message failed to send');
        return;
      }
      setMessages((previous) =>
        previous.some((item) => item._id === result.message._id) ? previous : [...previous, result.message]
      );
      setContent('');
      setError('');
    });
  };

  return (
    <Box maxW="container.md" mx="auto" p={6}>
      <Stack spacing={4}>
        <Flex align="center" gap={2}>
          <Text fontWeight="semibold">Connection:</Text>
          <Badge colorScheme={connected ? 'green' : 'red'}>{connected ? 'Online' : 'Offline'}</Badge>
        </Flex>
        <Input placeholder="Recipient user ID" value={recipient} onChange={handleRecipientChange} />
        <Button onClick={loadConversation} isDisabled={!recipient.trim()}>Load conversation</Button>
        <Box borderWidth="1px" borderRadius="md" p={4} minH="200px">
          {messages.map((message) => (
            <Text key={message._id}>{message.content}</Text>
          ))}
        </Box>
        <Textarea placeholder="Message" value={content} onChange={(event) => setContent(event.target.value)} maxLength={2000} />
        <Button
          colorScheme="blue"
          onClick={sendMessage}
          isDisabled={!connected || !recipient.trim() || !content.trim()}
        >
          Send
        </Button>
        {error && <Text color="red.500" role="alert">{error}</Text>}
      </Stack>
    </Box>
  );
}

export default Chat;
