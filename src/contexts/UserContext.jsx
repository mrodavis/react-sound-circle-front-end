import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../services/api';

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

// decode jwt -> { payload: { _id, username, ... } }
function decodePayloadFromToken(token) {
  try { return JSON.parse(atob(token.split('.')[1]))?.payload || null; }
  catch { return null; }
}

function getUserFromStorage() {
  const token = localStorage.getItem('token');
  return token ? decodePayloadFromToken(token) : null;
}

function UserProvider({ children }) {
  const [user, setUser] = useState(getUserFromStorage());

  const value = useMemo(() => ({
    user,
    isAuthed: !!user,
    setUser, // keep for compatibility

    async signUp({ username, email, password }) {
      const { token } = await api.signUp({ username, email, password });
      localStorage.setItem('token', token);
      setUser(decodePayloadFromToken(token));
    },

    async signIn({ emailOrUsername, password }) {
      // backend accepts either email or username
      const { token } = await api.signIn({ email: emailOrUsername, username: emailOrUsername, password });
      localStorage.setItem('token', token);
      setUser(decodePayloadFromToken(token));
    },

    signOut() {
      localStorage.removeItem('token');
      localStorage.removeItem('rememberUser'); // if you’re using it elsewhere
      setUser(null);
    },
  }), [user]);

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export { UserProvider, UserContext };
