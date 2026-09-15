import { Link } from "react-router-dom";
import { Bird, Code2 } from "lucide-react";
const footerLinks = {
  Platform: [{
    href: "/problems",
    label: "Problems"
  }, {
    href: "/contests",
    label: "Contests"
  }, {
    href: "/leaderboard",
    label: "Leaderboard"
  }],
  Resources: [{
    href: "#",
    label: "Documentation"
  }, {
    href: "#",
    label: "Tutorials"
  }, {
    href: "#",
    label: "Blog"
  }],
  Company: [{
    href: "#",
    label: "About"
  }, {
    href: "#",
    label: "Careers"
  }, {
    href: "#",
    label: "Contact"
  }]
};
export function Footer() {
  return <footer className="border-t border-border-subtle bg-card">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
                <Code2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold tracking-tight">CodeRyze</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Master DSA, ace coding interviews, and build your skills with our beginner-friendly platform.
            </p>
            <div className="mt-6 flex gap-4">
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground">
                <Bird className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground">
                <Code2 className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => <div key={category}>
              <h4 className="mb-4 text-sm font-semibold">{category}</h4>
              <ul className="space-y-3">
                {links.map(link => <li key={link.label}>
                    <Link to={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>)}
              </ul>
            </div>)}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border-subtle pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2024 CodeCampus. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="#" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy Policy
            </Link>
            <Link to="#" className="text-sm text-muted-foreground hover:text-foreground">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>;
}