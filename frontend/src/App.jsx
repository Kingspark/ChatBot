import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';
import { getVisitorId } from './visitorId';
import './App.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3777/api';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'X-Visitor-Id': getVisitorId() },
});
const USER_NAME_STORAGE_KEY = 'chatbot_user_name';
const NARROW_SCREEN = '(max-width: 860px)';

const getApiErrorMessage = error => {
  return (
    error.response?.data?.message ||
    error.message ||
    'There was an error generating a response.'
  );
};

const extractNameFromMessage = message => {
  const patterns = [
    /\bmy name is\s+([a-z][a-z\s'-]{0,39})\b/i,
    /\bi am\s+([a-z][a-z\s'-]{0,39})\b/i,
    /\bi'm\s+([a-z][a-z\s'-]{0,39})\b/i,
    /\bcall me\s+([a-z][a-z\s'-]{0,39})\b/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/[.!?,;:]+$/, '');
    }
  }

  return '';
};

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [failedMessage, setFailedMessage] = useState(null);
  const [historyStatus, setHistoryStatus] = useState('loading');
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => !window.matchMedia(NARROW_SCREEN).matches,
  );
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem(USER_NAME_STORAGE_KEY) || '';
  });
  const hasScrolledRef = useRef(false);
  const messagesEndRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await api.get('/chat/conversations');
      setConversations(response.data.data.conversations);
      setHistoryStatus('ready');
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setHistoryStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Jump straight to the latest message on first load, then glide to new ones.
  useEffect(() => {
    if (conversations.length === 0) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: hasScrolledRef.current ? 'smooth' : 'instant',
    });
    hasScrolledRef.current = true;
  }, [conversations, isLoading, errorMessage]);

  useEffect(() => {
    if (userName) {
      localStorage.setItem(USER_NAME_STORAGE_KEY, userName);
    }
  }, [userName]);

  const handleSendMessage = async question => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isLoading) return;

    const extractedName = extractNameFromMessage(trimmedQuestion);
    if (extractedName) {
      setUserName(extractedName);
    }

    // Optimistically add user message
    const tempUserMessage = {
      id: Date.now(),
      role: 'user',
      content: trimmedQuestion,
      createdAt: new Date().toISOString(),
    };

    setConversations(prev => [...prev, tempUserMessage]);
    setErrorMessage('');
    setFailedMessage(null);
    setIsLoading(true);

    try {
      const response = await api.post('/chat/conversations', {
        question: trimmedQuestion,
      });

      if (response.data.success) {
        const { userConversation, assistantConversation } = response.data.data;

        // Replace temp message with real ones
        setConversations(prev => {
          const filtered = prev.filter(msg => msg.id !== tempUserMessage.id);
          return [...filtered, userConversation, assistantConversation];
        });
      }
    } catch (error) {
      console.error('Error posting conversation:', error);
      setErrorMessage(getApiErrorMessage(error));
      setFailedMessage(tempUserMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Drops the unsent copy first so a retry never shows the question twice.
  const handleRetry = () => {
    if (!failedMessage || isLoading) return;
    setConversations(prev => prev.filter(msg => msg.id !== failedMessage.id));
    handleSendMessage(failedMessage.content);
  };

  const handleReloadHistory = () => {
    setHistoryStatus('loading');
    fetchConversations();
  };

  const handleSelectQuestion = id => {
    if (window.matchMedia(NARROW_SCREEN).matches) setIsSidebarOpen(false);
    document
      .getElementById(`message-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className='app'>
      <Sidebar
        conversations={conversations}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={handleSelectQuestion}
      />

      <main className='chat'>
        <ChatHeader
          userName={userName}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(open => !open)}
        />

        <MessageList
          conversations={conversations}
          historyStatus={historyStatus}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
          errorMessage={errorMessage}
          onRetry={handleRetry}
          onReloadHistory={handleReloadHistory}
          onPickStarter={handleSendMessage}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
