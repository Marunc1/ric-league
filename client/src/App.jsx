import { Routes, Route } from 'react-router-dom';
import { createContext, useContext, useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import News from './pages/News';
import Schedule from './pages/Schedule';
import Cities from './pages/Cities';
import Cafes from './pages/Cafes';
import CafePage from './pages/CafePage';
import Teams from './pages/Teams';
import TeamPage from './pages/TeamPage';
import Players from './pages/Players';
import PlayerPage from './pages/PlayerPage';
import Standings from './pages/Standings';
import Playoffs from './pages/Playoffs';
import Finals from './pages/Finals';
import HallOfFame from './pages/HallOfFame';
import CafeLogin from './pages/CafeLogin';
import CafeRegister from './pages/CafeRegister';
import CafeDashboard from './pages/CafeDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import CookiePolicy from './pages/CookiePolicy';
import CookieBanner from './components/CookieBanner';
import { useI18n } from './I18n';

export const AuthContext = createContext(null);
export function useAuth() { return useContext(AuthContext); }

export default function App() {
  const { t } = useI18n();
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('auth');
    if (saved) setAuth(JSON.parse(saved));
  }, []);

  const login = (data) => { localStorage.setItem('auth', JSON.stringify(data)); localStorage.setItem('token', data.token); setAuth(data); };
  const logout = () => { localStorage.removeItem('auth'); localStorage.removeItem('token'); setAuth(null); };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      <div className="site">
        <a className="skip-link" href="#main">{t('skip')}</a>
        <Navbar />
        <main id="main" className="site-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/news" element={<News />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/cities" element={<Cities />} />
            <Route path="/cafes" element={<Cafes />} />
            <Route path="/cafes/:slug" element={<CafePage />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:slug" element={<TeamPage />} />
            <Route path="/players" element={<Players />} />
            <Route path="/players/:id" element={<PlayerPage />} />
            <Route path="/standings" element={<Standings />} />
            <Route path="/playoffs" element={<Playoffs />} />
            <Route path="/finals" element={<Finals />} />
            <Route path="/hall-of-fame" element={<HallOfFame />} />
            <Route path="/cafe/login" element={<CafeLogin />} />
            <Route path="/cafe/register" element={<CafeRegister />} />
            <Route path="/cafe/dashboard" element={<CafeDashboard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/cookies" element={<CookiePolicy />} />
          </Routes>
        </main>
        <Footer />
        <CookieBanner />
      </div>
    </AuthContext.Provider>
  );
}
