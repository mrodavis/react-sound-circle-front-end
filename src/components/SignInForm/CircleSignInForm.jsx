import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../contexts/UserContext';
import styles from './CircleSignInForm.module.css'; // keep your existing css module if present

export default function CircleSignInForm() {
  const navigate = useNavigate();
  const { signIn } = useContext(UserContext);
  const [message, setMessage] = useState('');
  const [form, set] = useState({ emailOrUsername: '', password: '' });

  const handleChange = (e) => set({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setMessage('');
      await signIn(form);
      navigate('/');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const disabled = !form.emailOrUsername || !form.password;

  return (
    <main className={styles?.container || ''}>
      <section>
        <form onSubmit={handleSubmit} autoComplete="off">
          <h1>Log In</h1>
          <p>{message}</p>
          <div>
            <label htmlFor="emailOrUsername">Email or Username:</label>
            <input name="emailOrUsername" value={form.emailOrUsername} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="password">Password:</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" disabled={disabled}>Log In</button>
          <button type="button" onClick={() => navigate('/')}>Cancel</button>
        </form>
      </section>
    </main>
  );
}
