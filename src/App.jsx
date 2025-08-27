import { useContext, useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router';

import NavBar from './components/NavBar/NavBar';
import CircleSignUpForm from './components/SignUpForm/CircleSignUpForm';
import CircleSignInForm from './components/SignInForm/CircleSignInForm';
import Landing from './components/Landing/Landing';
import SoundByteList from './components/SoundByteList/SoundByteList';
import SoundByteDetails from './components/SoundByteDetails/SoundByteDetails';
import SoundByteForm from './components/SoundByteForm/SoundByteForm';
import Playlist from './components/Playlist/Playlist.jsx';

import { UserContext } from './contexts/UserContext';
import { api } from './services/api';

function Protected({ children }) {
  const { user } = useContext(UserContext);
  return user ? children : <Navigate to="/sign-in" replace />;
}

const App = () => {
  const { user } = useContext(UserContext);
  const [soundBytes, setSoundBytes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.listSoundBytes();
        const items = Array.isArray(data) ? data : (data?.items || []);
        setSoundBytes(items);
      } catch (e) {
        console.error(e);
      }
    };
    if (user) load();
  }, [user]);

  const handleAddSoundByte = async (payload) => {
    const created = await api.createSoundByte(payload);
    setSoundBytes((prev) => [created, ...prev]);
    navigate('/sound-bytes');
  };

  const handleDeleteSoundByte = async (soundByteId) => {
    await api.deleteSoundByte(soundByteId);
    setSoundBytes((prev) => prev.filter((sb) => sb._id !== soundByteId));
    navigate('/sound-bytes');
  };

  const handleUpdateSoundByte = async (soundByteId, payload) => {
    const updated = await api.updateSoundByte(soundByteId, payload);
    setSoundBytes((prev) => prev.map((sb) => (sb._id === soundByteId ? updated : sb)));
    navigate(`/sound-bytes/${soundByteId}`);
  };

  return (
    <>
      <NavBar />
      <Routes>
        {/* public */}
        <Route path="/" element={<Landing />} />
        <Route path="/sign-up" element={<CircleSignUpForm />} />
        <Route path="/sign-in" element={<CircleSignInForm />} />

        {/* protected */}
        <Route
          path="/sound-bytes"
          element={
            <Protected>
              <SoundByteList soundBytes={soundBytes} />
            </Protected>
          }
        />
        <Route
          path="/sound-bytes/new"
          element={
            <Protected>
              <SoundByteForm handleAddSoundByte={handleAddSoundByte} />
            </Protected>
          }
        />
        <Route
          path="/sound-bytes/:soundByteId"
          element={
            <Protected>
              <SoundByteDetails handleDeleteSoundByte={handleDeleteSoundByte} />
            </Protected>
          }
        />
        <Route
          path="/sound-bytes/:soundByteId/edit"
          element={
            <Protected>
              <SoundByteForm handleUpdateSoundByte={handleUpdateSoundByte} />
            </Protected>
          }
        />
      
        <Route 
          path="/me/jukebox" 
          element={
          <Playlist />
          } 
        />
         </Routes>
      </>
  );
};

export default App;
