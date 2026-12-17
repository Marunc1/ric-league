import { Link } from 'react-router-dom';
import { useAuth } from '../App';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/news', label: 'News' },
    { to: '/schedule', label: 'Schedule' },
    { to: '/cities', label: 'Cities' },
    { to: '/cafes', label: 'Internet Cafes' },
    { to: '/teams', label: 'Teams' },
    { to: '/players', label: 'Players' },
    { to: '/standings', label: 'Standings' },
    { to: '/playoffs', label: 'Playoffs' },
    { to: '/finals', label: 'Finals' },
    { to: '/hall-of-fame', label: 'Hall of Fame' },
  ];

  return (
    <nav className="bg-ric-card border-b border-ric-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ric-gold to-ric-blue flex items-center justify-center font-black text-xs">RIC</div>
            <div className="hidden sm:block">
              <span className="font-bold text-ric-gold text-sm">RIC League</span>
              <span className="text-[9px] text-gray-600 block leading-tight">by Loolish Gaming</span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className="px-2 py-1 text-xs text-gray-400 hover:text-ric-gold transition rounded">{l.label}</Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {auth?.role === 'admin' ? (
              <>
                <Link to="/admin" className="text-xs text-ric-blue hover:text-ric-gold transition">Admin</Link>
                <button onClick={() => { logout(); }} className="text-xs text-gray-600 hover:text-red-400 transition">Iesire</button>
              </>
            ) : auth?.role === 'cafe' ? (
              <>
                <Link to="/cafe/dashboard" className="text-xs text-ric-blue hover:text-ric-gold transition">Dashboard</Link>
                <button onClick={() => { logout(); }} className="text-xs text-gray-600 hover:text-red-400 transition">Iesire</button>
              </>
            ) : (
              <>
                <Link to="/cafe/login" className="text-xs text-gray-500 hover:text-ric-gold transition">Cafe Login</Link>
                <Link to="/admin/login" className="text-[10px] text-gray-700 hover:text-gray-500 transition">Admin</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="lg:hidden border-t border-ric-border overflow-x-auto">
        <div className="flex gap-1 px-4 py-1">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="px-2 py-1 text-[10px] text-gray-500 hover:text-ric-gold transition whitespace-nowrap">{l.label}</Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
