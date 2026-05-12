import React, { useState, useEffect } from 'react';
import './App.css';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';

const SESSION_KEY = 'ai_chat_user';

function App() {
  const [userName, setUserName] = useState<string | null>(() => {
    return sessionStorage.getItem(SESSION_KEY);
  });

  const handleLogin = (name: string) => {
    sessionStorage.setItem(SESSION_KEY, name);
    setUserName(name);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUserName(null);
  };

  // Clean up document title based on route
  useEffect(() => {
    document.title = userName ? `NeuralChat — ${userName}` : 'NeuralChat';
  }, [userName]);

  return (
    <div className="app">
      {userName ? (
        <ChatPage userName={userName} onLogout={handleLogout} />
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;
