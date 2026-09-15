import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Code2, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { appData } from '@/data/app-data';

const navLinks = appData.navLinks;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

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
          {isLanding ? <>
              <Button variant="ghost" asChild>
                <Link to="/dashboard">Sign In</Link>
              </Button>
              <Button asChild>
                <Link to="/dashboard">Get Started</Link>
              </Button>
            </> : <Button variant="soft" asChild>
              <Link to="/dashboard">Dashboard</Link>
            </Button>}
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
              <Button variant="outline" asChild>
                <Link to="/dashboard">Sign In</Link>
              </Button>
              <Button asChild>
                <Link to="/dashboard">Get Started</Link>
              </Button>
            </div>
          </nav>
        </div>}
    </header>;
}