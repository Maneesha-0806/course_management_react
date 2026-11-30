import { useEffect, useRef, useState } from 'react';
import apiClient from '../services/apiClient';
import { createSocket } from '../services/socketClient';
import { useAuth } from '../context/AuthContext';

function Chat() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [recipient, setRecipient] = useState('');
  const [content, setContent] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const recipientRef = useRef('');
  const requestRef = useRef(0);

  const selectedContact = contacts.find((contact) => contact.id === recipient);

  // People this account is allowed to message (enforced again by the server).
  useEffect(() => {
    let active = true;
    apiClient.get('/messages/contacts')
      .then((response) => { if (active) setContacts(response.data.contacts || []); })
      .catch(() => { if (active) setError('Unable to load your contacts'); })
      .finally(() => { if (active) setContactsLoading(false); });
    return () => { active = false; };
  }, []);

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

  // Load the history whenever the selected contact changes.
  useEffect(() => {
    recipientRef.current = recipient;
    requestRef.current += 1;
    const requestId = requestRef.current;
    setMessages([]);
    if (!recipient) return;

    apiClient.get(`/messages/${recipient}`)
      .then((response) => {
        if (requestId === requestRef.current) setMessages(response.data.messages || []);
      })
      .catch((requestError) => {
        if (requestId === requestRef.current) {
          setError(requestError.response?.data?.message || 'Unable to load conversation');
        }
      });
  }, [recipient]);

  const sendMessage = () => {
    const socket = socketRef.current;
    if (!socket || !connected || !recipient) return;
    socket.emit('message:send', { recipient, content }, (result) => {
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

  const senderLabel = (message) =>
    String(message.sender) === String(user?.id) ? 'You' : selectedContact?.name || 'Them';

  return (
    <section className="container container--md page" aria-label="Chat">
      <div className="stack">
        <div className="row">
          <strong>Connection:</strong>
          <span className={`badge ${connected ? 'badge--green' : 'badge--red'}`}>{connected ? 'Online' : 'Offline'}</span>
        </div>
        <label className="field">
          <span>Send a message to</span>
          <select
            className="select"
            value={recipient}
            onChange={(event) => { setRecipient(event.target.value); setError(''); }}
            disabled={contactsLoading}
          >
            <option value="">{contactsLoading ? 'Loading contacts…' : 'Select a contact'}</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>{contact.name} ({contact.role})</option>
            ))}
          </select>
        </label>
        {!contactsLoading && contacts.length === 0 && (
          <p>No contacts available yet. You can message your instructors and classmates once you are enrolled in a course.</p>
        )}
        <div className="card card__body" aria-live="polite" style={{ minHeight: 200 }}>
          {messages.map((message) => (
            <p key={message._id}><strong>{senderLabel(message)}:</strong> {message.content}</p>
          ))}
        </div>
        <label className="field">
          <span>Message</span>
          <textarea className="textarea" placeholder="Message" value={content} onChange={(event) => setContent(event.target.value)} maxLength={2000} />
        </label>
        <button
          className="button button--blue"
          type="button"
          onClick={sendMessage}
          disabled={!connected || !recipient || !content.trim()}
        >
          Send
        </button>
        {error && <p className="text-danger" role="alert">{error}</p>}
      </div>
    </section>
  );
}

export default Chat;
