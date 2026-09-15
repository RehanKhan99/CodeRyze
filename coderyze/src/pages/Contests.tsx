import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { appData } from '@/data/app-data';
import {
  Calendar,
  Clock,
  Trophy,
  Users,
  Zap,
  Timer,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

type Contest = {
  id: number;
  name: string;
  date: string;
  time: string;
  duration: string;
  participants: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'upcoming' | 'live' | 'ended';
  problems?: number;
};

const contests = appData.contests;
const pastContests = appData.contests.filter((contest) => contest.status === 'ended');

const difficultyColors = {
  beginner: "bg-success-soft text-difficulty-easy",
  intermediate: "bg-accent-soft text-difficulty-medium",
  advanced: "bg-destructive/10 text-difficulty-hard",
};

const Countdown = ({ targetDate }: { targetDate: Date }) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      setTimeLeft({
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="flex items-center gap-2">
      <Timer className="h-5 w-5 text-primary" />
      <div className="flex items-baseline gap-1 font-mono">
        <span className="text-2xl font-bold">{String(timeLeft.hours).padStart(2, "0")}</span>
        <span className="text-muted-foreground">:</span>
        <span className="text-2xl font-bold">{String(timeLeft.minutes).padStart(2, "0")}</span>
        <span className="text-muted-foreground">:</span>
        <span className="text-2xl font-bold">{String(timeLeft.seconds).padStart(2, "0")}</span>
      </div>
    </div>
  );
};

const ContestCard = ({ contest }: { contest: Contest }) => {
  const isLive = contest.status === "live";
  const isEnded = contest.status === "ended";

  return (
    <div
      className={`relative rounded-2xl border border-border-subtle bg-card p-6 transition-all hover:shadow-lg ${
        isLive ? "border-primary/30 bg-primary-soft/20" : ""
      }`}
    >
      {isLive && (
        <div className="absolute -right-2 -top-2">
          <Badge className="animate-pulse bg-primary text-primary-foreground">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary-foreground" />
            LIVE
          </Badge>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-accent" />
            <h3 className="font-semibold">{contest.name}</h3>
          </div>
          <Badge className={`mt-2 ${difficultyColors[contest.difficulty]} capitalize`}>
            {contest.difficulty}
          </Badge>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{contest.date}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{contest.duration}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{contest.participants.toLocaleString()} joined</span>
        </div>
        {contest.problems && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Zap className="h-4 w-4" />
            <span>{contest.problems} problems</span>
          </div>
        )}
      </div>

      <div className="mt-6">
        {isLive ? (
          <Button className="w-full" variant="hero">
            Enter Contest
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : isEnded ? (
          <Button className="w-full" variant="outline">
            <CheckCircle2 className="mr-2 h-4 w-4" />
            View Results
          </Button>
        ) : (
          <Button className="w-full">Register Now</Button>
        )}
      </div>
    </div>
  );
};

export default function Contests() {
  const liveContest = contests.find((c) => c.status === "live");
  const upcomingContests = contests.filter((c) => c.status === "upcoming");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold md:text-3xl">Contests</h1>
          <p className="mt-1 text-muted-foreground">
            Compete with peers and test your skills in timed challenges.
          </p>
        </div>

        {/* Live Contest Banner */}
        {liveContest && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary-soft to-card p-6 md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Badge className="animate-pulse bg-primary text-primary-foreground">
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary-foreground" />
                    LIVE NOW
                  </Badge>
                </div>
                <h2 className="mt-3 text-2xl font-bold">{liveContest.name}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {liveContest.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {liveContest.participants.toLocaleString()} participants
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="h-4 w-4" />
                    {liveContest.problems} problems
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-start gap-4 md:items-end">
                <div className="text-sm text-muted-foreground">Time Remaining</div>
                <Countdown targetDate={new Date(Date.now() + 2 * 60 * 60 * 1000)} />
                <Button size="lg" variant="hero">
                  Enter Contest
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Contest Tabs */}
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="bg-card border border-border-subtle">
            <TabsTrigger value="upcoming" className="gap-2">
              <Calendar className="h-4 w-4" />
              Upcoming
            </TabsTrigger>
            <TabsTrigger value="past" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Past Contests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="m-0">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingContests.map((contest) => (
                <ContestCard key={contest.id} contest={contest} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="past" className="m-0">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {pastContests.map((contest) => (
                <ContestCard key={contest.id} contest={contest} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* How Contests Work */}
        <div className="mt-12 rounded-2xl border border-border-subtle bg-card p-8">
          <h2 className="text-xl font-semibold">How Contests Work</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Register",
                description: "Sign up for upcoming contests. You'll be notified before they start.",
              },
              {
                step: "2",
                title: "Compete",
                description: "Solve problems within the time limit. Faster solutions score higher.",
              },
              {
                step: "3",
                title: "Climb",
                description: "Earn rating points and climb the leaderboard with each contest.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary">
                  {item.step}
                </div>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
