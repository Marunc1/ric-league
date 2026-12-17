import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">RIC</span>
            <span>
              <span className="brand-name">RIC League</span>
              <span className="brand-by">by Loolish Gaming</span>
            </span>
          </Link>
          <p className="footer-motto">Every City. One Champion. The national League of Legends circuit for internet cafes in Romania.</p>
        </div>
        <nav className="footer-col" aria-label="Competition">
          <h2>Competition</h2>
          <Link to="/standings">Standings</Link>
          <Link to="/schedule">Schedule</Link>
          <Link to="/playoffs">Playoffs</Link>
          <Link to="/finals">Finals</Link>
          <Link to="/hall-of-fame">Hall of Fame</Link>
        </nav>
        <nav className="footer-col" aria-label="Community">
          <h2>Community</h2>
          <Link to="/cities">Cities</Link>
          <Link to="/cafes">Internet Cafes</Link>
          <Link to="/teams">Teams</Link>
          <Link to="/players">Players</Link>
          <Link to="/news">News</Link>
        </nav>
        <nav className="footer-col" aria-label="Account">
          <h2>Account</h2>
          <Link to="/cafe/login">Cafe Login</Link>
          <Link to="/cafe/register">Register a Cafe</Link>
          <Link to="/admin/login">Admin</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} Loolish Gaming · RIC League
      </div>
    </footer>
  );
}
