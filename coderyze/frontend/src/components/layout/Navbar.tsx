import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Code2, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const navLinks = [
  { href: '/problems', label: 'Problems' },
  { href: '/contests', label: 'Contests' },
  { href: '/leaderboard', label: 'Leaderboard' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  return <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
            <Code2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-semibold tracking-tight">CodeRyze.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => <Link key={link.href} to={link.href} aria-current={location.pathname === link.href ? 'page' : undefined} className={cn('px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground', location.pathname === link.href && 'text-foreground')}>
              {link.label}
            </Link>)}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? <>
            <span className="text-sm font-medium">{user.name}</span>
            <Button variant="ghost" size="icon" aria-label="Log out" onClick={logout}><LogOut className="h-4 w-4" /></Button>
            <Button variant="soft" asChild><Link to="/dashboard">Dashboard</Link></Button>
          </> : <>
            <Button variant="ghost" asChild><Link to="/login">Sign In</Link></Button>
            <Button asChild><Link to="/register">Get Started</Link></Button>
          </>}
        </div>

        {/* Mobile Menu Button */}
        <button type="button" aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen} className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-secondary md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && <div className="animate-fade-in border-t border-border-subtle bg-background md:hidden">
          <nav className="container flex flex-col gap-1 py-4">
            {navLinks.map((link) => <Link key={link.href} to={link.href} aria-current={location.pathname === link.href ? 'page' : undefined} className={cn('rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground', location.pathname === link.href && 'bg-secondary text-foreground')} onClick={() => setMobileMenuOpen(false)}>
                {link.label}
              </Link>)}
            <div className="mt-2 flex flex-col gap-2 border-t border-border-subtle pt-4">
              {user ? <Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" />Log out</Button> : <>
                <Button variant="outline" asChild><Link to="/login">Sign In</Link></Button>
                <Button asChild><Link to="/register">Get Started</Link></Button>
              </>}
            </div>
          </nav>
        </div>}
    </header>;
}