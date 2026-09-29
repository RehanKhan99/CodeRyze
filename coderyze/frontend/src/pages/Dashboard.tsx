import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, BookOpen, CheckCircle2, Code2, Flame, Target, TrendingUp } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { DashboardResponse } from '@/types/api';

const difficultyColors = {
  easy: 'text-difficulty-easy bg-success-soft',
  medium: 'text-difficulty-medium bg-accent-soft',
  hard: 'text-difficulty-hard bg-destructive/10',
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiFetch<DashboardResponse>('/api/dashboard'),
    enabled: Boolean(user),
  });

  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  if (isError || !data) return <div className="flex min-h-screen items-center justify-center text-destructive">{error instanceof Error ? error.message : 'Unable to load dashboard.'}</div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold md:text-3xl">Welcome back, {data.user.name}!</h1>
          <p className="mt-1 text-muted-foreground">Keep up the momentum. You're doing great!</p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<Flame className="h-6 w-6 text-streak" />} label="Current Streak" value={`${data.streak} days`} />
          <StatCard icon={<CheckCircle2 className="h-6 w-6 text-success" />} label="Problems Solved" value={`${data.problems_solved} / ${data.total_problems}`} />
          <StatCard icon={<Target className="h-6 w-6 text-primary" />} label="Current Level" value={data.current_level} />
          <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft"><TrendingUp className="h-6 w-6 text-accent" /></div><span className="text-xs font-medium text-muted-foreground">XP Progress</span></div>
            <div className="mt-4 flex items-baseline justify-between"><span className="text-lg font-bold">{data.xp} XP</span><span className="text-xs text-muted-foreground">{data.xp_to_next} to next level</span></div>
            <Progress value={(data.xp / data.xp_to_next) * 100} className="mt-2 h-2" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-border-subtle bg-card">
              <div className="flex items-center justify-between border-b border-border-subtle p-5"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft"><BookOpen className="h-5 w-5 text-primary" /></div><h2 className="font-semibold">Recommended for You</h2></div><Button variant="ghost" size="sm" asChild><Link to="/problems">View All<ArrowRight className="h-4 w-4" /></Link></Button></div>
              <div className="divide-y divide-border-subtle">
                {data.recommended_problems.map((problem) => <Link key={problem.id} to={`/problem/${problem.slug}`} className="flex items-center justify-between p-4 transition-colors hover:bg-secondary/50"><div className="flex items-center gap-4"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary"><Code2 className="h-5 w-5 text-muted-foreground" /></div><div><div className="font-medium">{problem.title}</div><div className="text-xs text-muted-foreground">{problem.topic} • {Math.round(problem.acceptance_rate * 100)}%</div></div></div><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${difficultyColors[problem.difficulty]}`}>{problem.difficulty}</span></Link>)}
              </div>
            </section>

            <section className="rounded-2xl border border-border-subtle bg-card"><div className="flex items-center gap-3 border-b border-border-subtle p-5"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft"><CheckCircle2 className="h-5 w-5 text-success" /></div><h2 className="font-semibold">Recent Activity</h2></div><div className="divide-y divide-border-subtle">{data.recent_activity.map((activity, index) => <div key={`${activity.problem}-${index}`} className="flex items-center gap-4 p-4"><Code2 className="h-4 w-4 text-accent" /><span className="flex-1 text-sm">{activity.type === 'solved' ? 'Solved' : 'Attempted'} <span className="font-medium">{activity.problem}</span></span><span className="text-xs text-muted-foreground">{activity.time}</span></div>)}</div></section>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-card p-5"><h3 className="font-semibold">Score</h3><p className="mt-4 text-4xl font-bold">{data.score}</p><p className="text-sm text-muted-foreground">Points from accepted submissions</p><Button variant="outline" className="mt-6 w-full" asChild><Link to="/problems">Practice more</Link></Button></div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft">{icon}</div><span className="text-xs font-medium text-muted-foreground">{label}</span></div><div className="mt-4 text-3xl font-bold">{value}</div></div>;
}
