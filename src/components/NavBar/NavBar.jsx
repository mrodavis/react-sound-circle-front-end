import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';
import styles from './NavBar.module.css';

const NavBar = () => {
  const location = useLocation();
  const { user, signOut } = useUser();

  const isActive = (path) => (location.pathname === path ? styles.active : '');

  return (
    <nav className={styles.container}>
      {/* Brand */}
      <div className={styles.brand}>
        <Link to='/'>
          <span className={styles.brandText}>SoundCircle</span>
        </Link>
      </div>

      {/* Main content */}
      <div className={styles.navContent}>
        {user ? (
          <>
            {/* Left: primary nav */}
            <ul className={styles.mainNav}>
              <li><Link to='/me/jukebox' className={isActive('/')}>PLAYLIST</Link></li>
              <li><Link to='/' className={isActive('/')}>FEED</Link></li>
              <li><Link to='/discover' className={isActive('/discover')}>DISCOVER</Link></li>
              <li>
                <Link
                  to='/sound-bytes/new'
                  className={`${styles.newPostBtn} ${isActive('/sound-bytes/new')}`}
                >
                  + NEW SOUND
                </Link>
              </li>
              <li><Link to='/' className={isActive('/')}>PROFILE</Link></li>
            </ul>

            {/* Right: simple user chip + sign out (no dropdown) */}
            <div className={styles.userSection} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className={styles.avatar}>
                  {(user.displayName?.[0] || user.username?.[0] || 'U').toUpperCase()}
                </div>
                <span className={styles.username}>
                  {user.displayName || user.username}
                </span>
              </div>
              <button onClick={signOut} className={styles.signOutBtn}>Sign Out</button>
            </div>
          </>
        ) : (
          <ul className={styles.authNav}>
            <li><Link to='/' className={isActive('/')}>HOME</Link></li>
            <li><Link to='/discover' className={isActive('/discover')}>DISCOVER</Link></li>
            <li><Link to='/sign-in' className={`${styles.loginBtn} ${isActive('/sign-in')}`}>LOG IN</Link></li>
            <li><Link to='/sign-up' className={`${styles.signupBtn} ${isActive('/sign-up')}`}>SIGN UP</Link></li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
