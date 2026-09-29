import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Flame,
  Trophy,
  Users,
  Zap,
  CheckCircle2,
  Target,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Structured Learning",
    description: "Follow curated paths from basics to advanced DSA, designed for college students.",
  },
  {
    icon: Code2,
    title: "500+ Problems",
    description: "Practice with problems ranging from easy to hard, covering all major topics.",
  },
  {
    icon: Trophy,
    title: "Weekly Contests",
    description: "Compete with peers in timed contests and climb the leaderboard.",
  },
  {
    icon: Flame,
    title: "Streak System",
    description: "Build consistency with daily streaks and unlock achievements.",
  },
  {
    icon: Users,
    title: "College Community",
    description: "Connect with students from top colleges and learn together.",
  },
  {
    icon: Zap,
    title: "Interview Prep",
    description: "Get ready for tech interviews with company-specific problem sets.",
  },
];

const stats = [
  { value: "50K+", label: "Active Students" },
  { value: "500+", label: "Problems" },
  { value: "100+", label: "Colleges" },
  { value: "95%", label: "Satisfaction" },
];

const testimonials = [
  {
    quote: "CodeCampus helped me crack my dream internship at Google. The structured approach made DSA less intimidating.",
    author: "Priya S.",
    role: "CS Student, IIT Delhi",
  },
  {
    quote: "Finally, a platform that doesn't overwhelm beginners. The UI is so calming that I can code for hours.",
    author: "Rahul M.",
    role: "ECE Student, NIT Trichy",
  },
  {
    quote: "The weekly contests are perfectly timed for college schedules. Love the beginner-friendly difficulty curve.",
    author: "Ananya K.",
    role: "IT Student, BITS Pilani",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.08),transparent_50%)]" />
        <div className="container py-20 md:py-28 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="animate-fade-in-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">
                <Zap className="h-4 w-4" />
                <span>Built for college students</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                Master coding with
                <span className="block text-primary">calm confidence</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
                A beginner-friendly platform to learn DSA, practice coding, and prepare for interviews. 
                No stress, just consistent progress.
              </p>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button size="xl" variant="hero" asChild>
                <Link to="/dashboard">
                  Start Learning Free
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link to="/problems">Browse Problems</Link>
              </Button>
            </div>

            {/* Trust badges */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>100% Free to start</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Join 50K+ students</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border-subtle bg-card/50">
        <div className="container py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-primary md:text-4xl">{stat.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Everything you need to excel
            </h2>
            <p className="mt-4 text-muted-foreground">
              From structured learning paths to competitive contests, we've got you covered.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border-subtle bg-card p-6 transition-all duration-200 hover:border-primary/20 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-border-subtle bg-card/50 py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Your journey to mastery
            </h2>
            <p className="mt-4 text-muted-foreground">
              A simple, proven approach to become interview-ready.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Target,
                title: "Pick Your Path",
                description: "Choose from DSA fundamentals, interview prep, or competitive programming tracks.",
              },
              {
                step: "02",
                icon: Code2,
                title: "Practice Daily",
                description: "Solve curated problems with detailed explanations. Build your streak.",
              },
              {
                step: "03",
                icon: TrendingUp,
                title: "Track Progress",
                description: "Monitor your growth with analytics. Compete in contests. Land your dream job.",
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft">
                  <item.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-5xl font-bold text-primary/10">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Loved by students everywhere
            </h2>
            <p className="mt-4 text-muted-foreground">
              Join thousands of students who are already improving their skills.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.author}
                className="rounded-2xl border border-border-subtle bg-card p-6"
              >
                <p className="text-muted-foreground">"{testimonial.quote}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{testimonial.author}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border-subtle bg-card/50 py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Ready to start your journey?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Join 50,000+ students who are building their coding skills every day.
            </p>
            <div className="mt-8">
              <Button size="xl" variant="hero" asChild>
                <Link to="/dashboard">
                  Get Started for Free
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
