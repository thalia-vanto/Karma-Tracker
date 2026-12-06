import './Navigation.css';

function Navigation({ currentPage, onNavigate }) {
  const pages = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'points', label: 'Points' },
    { id: 'rewards', label: 'Rewards' },
    { id: 'history', label: 'History' }
  ];

  return (
    <header className="topbar">
      <button
        className="brand"
        onClick={() => onNavigate('dashboard')}
      >
        <span className="brand-symbol">❤️</span>
        <span>Karma Tracker</span>
      </button>

      <nav className="navigation">
        {pages.map((page) => (
          <button
            key={page.id}
            className={currentPage === page.id ? 'active' : ''}
            onClick={() => onNavigate(page.id)}
          >
            {page.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

export default Navigation;