import { useState, useEffect } from 'react';

const USER_NAME_KEY = 'lm-studio-chat-user-name';

export function useUser() {
  const [userName, setUserNameState] = useState<string>('User');

  useEffect(() => {
    const stored = localStorage.getItem(USER_NAME_KEY);
    if (stored) {
      setUserNameState(stored);
    }
  }, []);

  const setUserName = (name: string) => {
    if (name.trim()) {
      localStorage.setItem(USER_NAME_KEY, name.trim());
      setUserNameState(name.trim());
    }
  };

  return {
    userName,
    setUserName,
  };
}






