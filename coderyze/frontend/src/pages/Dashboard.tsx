import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Target,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { appData } from '@/data/app-data';

const userData = appData.user;
const upcomingContests = appData.contests.filter((contest) => contest.status === 'upcoming').slice(0, 2);
const recommendedProblems = appData.recommendedProblems;
const recentActivity = appData.recentActivity;

const difficultyColors = {
  easy: "text-difficulty-easy bg-success-soft",
  medium: "text-difficulty-medium bg-accent-soft",
  hard: "text-difficulty-hard bg-destructive/10",
};

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold md:text-3xl">
            Welcome back, {userData.name}! 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Keep up the momentum. You're doing great!
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Streak Card */}
          <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-streak-soft">
                <Flame className="h-6 w-6 text-streak" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Current Streak</span>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-bold">{userData.streak}</span>
              <span className="ml-1 text-muted-foreground">days</span>
            </div>
          </div>

          {/* Problems Solved */}
          <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-soft">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Problems Solved</span>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-bold">{userData.problemsSolved}</span>
              <span className="ml-1 text-muted-foreground">/ {userData.totalProblems}</span>
            </div>
          </div>

          {/* Current Level */}
          <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Current Level</span>
            </div>
            <div className="mt-4">
              <span className="text-xl font-bold">{userData.currentLevel}</span>
            </div>
          </div>

          {/* XP Progress */}
          <div className="rounded-2xl border border-border-subtle bg-card p-5 transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft">
                <TrendingUp className="h-6 w-6 text-accent" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">XP Progress</span>
            </div>
            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold">{userData.xp} XP</span>
                <span className="text-xs text-muted-foreground">{userData.xpToNext} to next level</span>
              </div>
              <Progress value={(userData.xp / userData.xpToNext) * 100} className="mt-2 h-2" />
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Recommended Problems */}
            <div className="rounded-2xl border border-border-subtle bg-card">
              <div className="flex items-center justify-between border-b border-border-subtle p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-semibold">Recommended for You</h2>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/problems">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="divide-y divide-border-subtle">
                {recommendedProblems.map((problem) => (
                  <Link
                    key={problem.id}
                    to={`/problem/${problem.id}`}
                    className="flex items-center justify-between p-4 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                        <Code2 className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="font-medium">{problem.title}</div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{problem.topic}</span>
                          <span>•</span>
                          <span>{problem.acceptance}</span>
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                        difficultyColors[problem.difficulty]
                      }`}
                    >
                      {problem.difficulty}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-2xl border border-border-subtle bg-card">
              <div className="flex items-center gap-3 border-b border-border-subtle p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft">
                  <Clock className="h-5 w-5 text-success" />
                </div>
                <h2 className="font-semibold">Recent Activity</h2>
              </div>
              <div className="divide-y divide-border-subtle">
                {recentActivity.map((activity, i) => (
                  <div key={i} className="flex items-center gap-4 p-4">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        activity.type === "solved" ? "bg-success-soft" : "bg-accent-soft"
                      }`}
                    >
                      {activity.type === "solved" ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <Code2 className="h-4 w-4 text-accent" />
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="text-sm">
                        {activity.type === "solved" ? "Solved" : "Attempted"}{" "}
                        <span className="font-medium">{activity.problem}</span>
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Contests */}
            <div className="rounded-2xl border border-border-subtle bg-card">
              <div className="flex items-center gap-3 border-b border-border-subtle p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft">
                  <Trophy className="h-5 w-5 text-accent" />
                </div>
                <h2 className="font-semibold">Upcoming Contests</h2>
              </div>
              <div className="space-y-3 p-5">
                {upcomingContests.map((contest) => (
                  <Link
                    key={contest.id}
                    to="/contests"
                    className="block rounded-xl border border-border-subtle p-4 transition-all hover:border-primary/20 hover:shadow-sm"
                  >
                    <div className="font-medium">{contest.name}</div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {contest.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {contest.duration}
                      </div>
                    </div>
                  </Link>
                ))}
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/contests">View All Contests</Link>
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="rounded-2xl border border-border-subtle bg-card p-5">
              <h3 className="font-semibold">This Week's Progress</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Easy</span>
                    <span className="font-medium">8 / 10</span>
                  </div>
                  <Progress value={80} className="mt-1.5 h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Medium</span>
                    <span className="font-medium">3 / 5</span>
                  </div>
                  <Progress value={60} className="mt-1.5 h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Hard</span>
                    <span className="font-medium">1 / 2</span>
                  </div>
                  <Progress value={50} className="mt-1.5 h-2" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
