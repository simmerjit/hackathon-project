import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDbAuth } from '../context/AuthContext';
import { UserButton, SignInButton, SignedIn, SignedOut } from '@clerk/clerk-react';

const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/courses', label: 'Courses' },
  { path: '/progress', label: 'Progress' },
  { path: '/ai-assistant', label: 'AI Counselor' },
];

const Navbar = () => {
  const { user } = useDbAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/courses?search=${encodeURIComponent(search)}`);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
        scrolled ? 'glass-luxury shadow-[0_2px_20px_rgba(0,0,0,0.5)]' : ''
      }`}
      style={{ background: scrolled ? undefined : 'rgba(20,16,8,0.92)', borderBottom: '1px solid rgba(201,162,39,0.15)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex items-center h-[60px] gap-6">

          {/* ── Logo ──────────────────────────────────────────── */}
          <Link
            to="/dashboard"
            className="flex-shrink-0 flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#c9a227] to-[#8a6a10] flex items-center justify-center shadow-[0_0_12px_rgba(201,162,39,0.35)] group-hover:shadow-[0_0_20px_rgba(201,162,39,0.55)] transition-all">
              <span className="font-bold text-[#0e0c07] text-sm">E</span>
            </div>
            <span
              className="font-display text-[17px] font-semibold tracking-wide text-shimmer"
            >
              Elite Learning Sphere
            </span>
          </Link>

          {/* ── Center Search ─────────────────────────────────── */}
          <div className="flex-1 max-w-md mx-auto hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5c5040] text-sm">⌕</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search..."
                className="search-luxury w-full pl-9 pr-4 py-2.5 text-sm"
              />
            </form>
          </div>

          {/* ── Desktop Nav Links ─────────────────────────────── */}
          <nav className="hidden lg:flex items-center gap-1 flex-shrink-0">
            {NAV_LINKS.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                  location.pathname === link.path || location.pathname.startsWith(link.path + '/')
                    ? 'text-[#c9a227] bg-[rgba(201,162,39,0.1)]'
                    : 'text-[#a09070] hover:text-[#e8d5a0] hover:bg-[rgba(255,235,180,0.05)]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* ── Right — Profile Avatar & Login ────────────────── */}
          <div className="flex items-center gap-3 flex-shrink-0 ml-auto">
            <SignedIn>
              <div className="hidden sm:flex items-center gap-2 mr-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[rgba(201,162,39,0.2)] bg-[rgba(201,162,39,0.07)]">
                  <span className="text-xs">🔥</span>
                  <span className="text-[11px] font-bold text-[#c9a227]">{user?.streak || 0}</span>
                </div>
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    userButtonAvatarBox: "w-8 h-8 border border-[rgba(201,162,39,0.4)]"
                  }
                }}
              />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="btn-gold px-4 py-1.5 text-sm">Sign In</button>
              </SignInButton>
            </SignedOut>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden ml-4 p-2 text-[#a09070] hover:text-[#c9a227]"
          >
            <div className="space-y-1.5">
              <span className={`block w-5 h-0.5 bg-current transition-all ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`block w-5 h-0.5 bg-current transition-all ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-0.5 bg-current transition-all ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[rgba(201,162,39,0.12)] animate-fade-in-up" style={{ background: '#1a1410' }}>
          {/* Search on mobile */}
          <div className="px-6 py-3">
            <form onSubmit={handleSearch} className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5c5040] text-sm">⌕</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="search-luxury w-full pl-9 pr-4 py-2.5 text-sm"
              />
            </form>
          </div>
          <nav className="px-4 pb-4 space-y-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === link.path
                    ? 'text-[#c9a227] bg-[rgba(201,162,39,0.1)]'
                    : 'text-[#a09070] hover:text-[#e8d5a0]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
