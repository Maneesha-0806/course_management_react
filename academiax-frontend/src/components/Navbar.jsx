import { useContext } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout(user?.role === 'admin' || user?.role === 'faculty' ? '/admin/login' : '/login');
  };

  const links = (
    <>
      <RouterLink to="/courses">Catalog</RouterLink>
      {user?.role === 'student' && (
        <>
          <RouterLink to="/dashboard">Dashboard</RouterLink>
          <RouterLink to="/my-courses">My Courses</RouterLink>
          <RouterLink to="/progress">Progress</RouterLink>
          <RouterLink to="/assignments">Assignments</RouterLink>
          <RouterLink to="/notifications">Notifications</RouterLink>
          <RouterLink to="/certificate">Certificates</RouterLink>
          <RouterLink to="/settings">Settings</RouterLink>
          <RouterLink to="/chat">Chat</RouterLink>
        </>
      )}
      {(user?.role === 'admin' || user?.role === 'faculty') && (
        <>
          <RouterLink to="/admin/dashboard">Admin Dashboard</RouterLink>
          <RouterLink to="/admin/courses">Manage Courses</RouterLink>
          <RouterLink to="/admin/assignments">Manage Assignments</RouterLink>
          <RouterLink to="/admin/roster">Manage Roster</RouterLink>
          <RouterLink to="/admin/notifications">Manage Notifications</RouterLink>
          <RouterLink to="/admin/certificate">Manage Certificates</RouterLink>
          <RouterLink to="/admin/settings">Admin Settings</RouterLink>
          <RouterLink to="/admin/chat">Admin Chat</RouterLink>
        </>
      )}
    </>
  );

  return (
    <header className="site-header">
      <div className="nav-inner">
        <RouterLink className="brand" to="/">AcademiaX</RouterLink>
        <nav className="nav-links desktop-nav" aria-label="Main navigation">{links}</nav>
        <div className="nav-actions">
          {user ? (
            <details className="account-menu">
              <summary aria-label="Open account menu" className="row">
                <span className="desktop-nav">{user.name}</span>
                <span className="avatar" aria-hidden="true">{user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span>
              </summary>
              <div className="menu-panel">
                <RouterLink to={user.role === 'admin' || user.role === 'faculty' ? '/admin/dashboard' : '/dashboard'}>My Profile</RouterLink>
                <button type="button" onClick={handleLogout}>Logout</button>
              </div>
            </details>
          ) : (
            <>
              <RouterLink to="/login">Sign In</RouterLink>
              <RouterLink className="button button--small" to="/register">Sign Up</RouterLink>
            </>
          )}
          <details className="nav-menu mobile-only">
            <summary className="button button--outline button--small" aria-label="Open navigation menu">Menu</summary>
            <nav className="menu-panel" aria-label="Mobile navigation">{links}</nav>
          </details>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
