import { Navbar } from '@/components/layout/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import type { LeaderboardEntry, LeaderboardResponse } from '@/types/api';
import { Crown, Flame, Medal, TrendingUp, Trophy, Users } from 'lucide-react';

const getRankBadge = (rank: number) => {
  if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-muted-foreground">{rank}</span>;
};

const LeaderboardTable = ({ data }: { data: readonly LeaderboardEntry[] }) => (
  <div className="overflow-hidden rounded-xl border border-border-subtle bg-card">
    <div className="hidden md:grid md:grid-cols-[60px_1fr_200px_100px_100px_120px] items-center gap-4 border-b border-border-subtle bg-muted/50 px-4 py-3 text-sm font-medium text-muted-foreground">
      <span className="text-center">Rank</span>
      <span>User</span>
      <span>College</span>
      <span className="text-center">Solved</span>
      <span className="text-center">Streak</span>
      <span className="text-center">Rating</span>
    </div>
    <div className="divide-y divide-border-subtle">
      {data.map((entry) => (
        <div
          key={entry.rank}
          className={`flex flex-col gap-3 p-4 transition-colors hover:bg-secondary/50 md:grid md:grid-cols-[60px_1fr_200px_100px_100px_120px] md:items-center md:gap-4 ${
            entry.rank <= 3 ? "bg-primary-soft/30" : ""
          }`}
        >
          <div className="flex items-center gap-3 md:justify-center">
            <div className="flex h-8 w-8 items-center justify-center font-semibold">
              {getRankBadge(entry.rank)}
            </div>
            <span className="font-medium md:hidden">{entry.name}</span>
          </div>
          <div className="hidden md:block">
            <div className="font-medium">{entry.name}</div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground md:block">
            <Users className="h-4 w-4 md:hidden" />
            <span>{entry.college}</span>
          </div>
          <div className="flex items-center gap-4 text-sm md:justify-center md:block md:text-center">
            <span className="flex items-center gap-1 md:block">
              <span className="text-muted-foreground md:hidden">Solved:</span>
              <span className="font-medium">{entry.solved}</span>
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm md:justify-center">
            <Flame className="h-4 w-4 text-streak" />
            <span className="font-medium">{entry.streak}</span>
          </div>
          <div className="flex items-center justify-between md:justify-center md:gap-2">
            <span className="font-semibold">{entry.rating}</span>
            <span
              className={`flex items-center gap-0.5 text-xs ${
                entry.change > 0
                  ? "text-success"
                  : entry.change < 0
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
            >
              <TrendingUp className={`h-3 w-3 ${entry.change < 0 ? "rotate-180" : ""}`} />
              {Math.abs(entry.change)}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function Leaderboard() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => apiFetch<LeaderboardResponse>("/api/leaderboard"),
  });

  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading leaderboard...</div>;
  if (isError || !data) return <div className="flex min-h-screen items-center justify-center text-destructive">{error instanceof Error ? error.message : "Unable to load leaderboard."}</div>;

  const globalLeaderboard = data.global_entries;
  const weeklyLeaderboard = data.weekly_entries;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft">
            <Trophy className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">Leaderboard</h1>
            <p className="text-muted-foreground">
              See where you stand among the best coders
            </p>
          </div>
        </div>

        {/* Top 3 Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {globalLeaderboard.slice(0, 3).map((entry, i) => (
            <div
              key={entry.rank}
              className={`relative overflow-hidden rounded-2xl border border-border-subtle p-6 ${
                i === 0
                  ? "bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20"
                  : i === 1
                  ? "bg-gradient-to-br from-gray-50 to-slate-100 dark:from-gray-900/20 dark:to-slate-900/20"
                  : "bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20"
              }`}
            >
              <div className="absolute right-4 top-4 text-5xl font-bold opacity-10">
                #{entry.rank}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-lg font-bold">
                  {entry.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold">{entry.name}</div>
                  <div className="text-sm text-muted-foreground">{entry.college}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div>
                  <div className="text-2xl font-bold">{entry.rating}</div>
                  <div className="text-xs text-muted-foreground">Rating</div>
                </div>
                <div className="h-8 w-px bg-border" />
                <div>
                  <div className="text-lg font-semibold">{entry.solved}</div>
                  <div className="text-xs text-muted-foreground">Solved</div>
                </div>
                <div className="h-8 w-px bg-border" />
                <div className="flex items-center gap-1">
                  <Flame className="h-4 w-4 text-streak" />
                  <span className="font-semibold">{entry.streak}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Leaderboard Tabs */}
        <Tabs defaultValue="global" className="space-y-6">
          <TabsList className="bg-card border border-border-subtle">
            <TabsTrigger value="global" className="gap-2">
              <Trophy className="h-4 w-4" />
              All Time
            </TabsTrigger>
            <TabsTrigger value="weekly" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              This Week
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="m-0">
            <LeaderboardTable data={globalLeaderboard} />
          </TabsContent>

          <TabsContent value="weekly" className="m-0">
            <LeaderboardTable data={weeklyLeaderboard} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
