import { useNotifications } from '../context/NotificationContext';

const Notifications = () => {
  const { notifications, loading, error, markAsRead } = useNotifications();

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading notifications...</div>;
  }

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (Boolean(a.readAt) === Boolean(b.readAt)) return new Date(b.createdAt) - new Date(a.createdAt);
    return a.readAt ? 1 : -1;
  });

  return (
    <main className="container container--md page">
      <h1 className="page-title">Notifications</h1>
      <p className="page-subtitle">Stay updated on your course progress and grades.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="stack">
        {sortedNotifications.length ? sortedNotifications.map((notification) => (
          <article className="card card__body" key={notification._id} style={{ borderLeft: `4px solid ${notification.readAt ? '#64748b' : '#3b82f6'}` }}>
            <div className="row row--between row--wrap">
              <div>
                <div className="row">
                  {!notification.readAt && <span className="badge">New</span>}
                  <span className="text-muted">{new Date(notification.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <p style={{ fontWeight: notification.readAt ? 400 : 700 }}>{notification.message}</p>
              </div>
              {!notification.readAt && (
                <button className="button button--outline button--small" type="button" onClick={() => markAsRead(notification._id)}>Mark as Read</button>
              )}
            </div>
          </article>
        )) : <div className="card card__body page--center"><p className="text-muted">You're all caught up! No new notifications.</p></div>}
      </div>
    </main>
  );
};

export default Notifications;
