import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Code2, Search } from 'lucide-react';
import { appData } from '@/data/app-data';

const problems = appData.problems;

const topics = ["All Topics", "Arrays", "Linked List", "Stack", "Dynamic Programming", "Binary Search", "BFS", "Backtracking", "Two Pointers", "Sliding Window"];

const difficultyColors = {
  easy: "bg-success-soft text-difficulty-easy",
  medium: "bg-accent-soft text-difficulty-medium",
  hard: "bg-destructive/10 text-difficulty-hard",
};

const statusIcons = {
  solved: <CheckCircle2 className="h-5 w-5 text-success" />,
  attempted: <Circle className="h-5 w-5 text-accent fill-accent/20" />,
  todo: <Circle className="h-5 w-5 text-muted-foreground" />,
};

export default function Problems() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [topic, setTopic] = useState("All Topics");
  const [status, setStatus] = useState("all");

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = difficulty === "all" || problem.difficulty === difficulty;
    const matchesTopic = topic === "All Topics" || problem.topic === topic;
    const matchesStatus = status === "all" || problem.status === status;
    return matchesSearch && matchesDifficulty && matchesTopic && matchesStatus;
  });

  const stats = {
    total: problems.length,
    solved: problems.filter((p) => p.status === "solved").length,
    easy: problems.filter((p) => p.difficulty === "easy").length,
    medium: problems.filter((p) => p.difficulty === "medium").length,
    hard: problems.filter((p) => p.difficulty === "hard").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold md:text-3xl">Problem Set</h1>
          <p className="mt-1 text-muted-foreground">
            Practice and master algorithms to ace your interviews.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-border-subtle bg-card p-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-primary" />
            <span className="text-sm">
              <span className="font-semibold">{stats.solved}</span>
              <span className="text-muted-foreground"> / {stats.total} solved</span>
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className={difficultyColors.easy}>
              Easy: {stats.easy}
            </Badge>
            <Badge variant="secondary" className={difficultyColors.medium}>
              Medium: {stats.medium}
            </Badge>
            <Badge variant="secondary" className={difficultyColors.hard}>
              Hard: {stats.hard}
            </Badge>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search problems"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent>
              {topics.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="solved">Solved</SelectItem>
              <SelectItem value="attempted">Attempted</SelectItem>
              <SelectItem value="todo">Todo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Problem Table */}
        <div className="rounded-xl border border-border-subtle bg-card overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[50px_1fr_120px_150px_100px] items-center gap-4 border-b border-border-subtle bg-muted/50 px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Status</span>
            <span>Title</span>
            <span>Difficulty</span>
            <span>Topic</span>
            <span>Acceptance</span>
          </div>
          <div className="divide-y divide-border-subtle">
            {filteredProblems.map((problem) => (
              <Link
                key={problem.id}
                to={`/problem/${problem.id}`}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-secondary/50 md:grid md:grid-cols-[50px_1fr_120px_150px_100px] md:items-center md:gap-4"
              >
                <div className="flex items-center gap-3 md:block">
                  {statusIcons[problem.status]}
                </div>
                <div>
                  <span className="font-medium">{problem.title}</span>
                  <div className="mt-1 flex items-center gap-2 md:hidden">
                    <Badge className={`${difficultyColors[problem.difficulty]} capitalize`}>
                      {problem.difficulty}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{problem.topic}</span>
                  </div>
                </div>
                <div className="hidden md:block">
                  <Badge className={`${difficultyColors[problem.difficulty]} capitalize`}>
                    {problem.difficulty}
                  </Badge>
                </div>
                <div className="hidden text-sm text-muted-foreground md:block">
                  {problem.topic}
                </div>
                <div className="hidden text-sm text-muted-foreground md:block">
                  {problem.acceptance}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {filteredProblems.length === 0 && (
          <div className="mt-8 text-center">
            <p className="text-muted-foreground">No problems match your filters.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setDifficulty("all");
                setTopic("All Topics");
                setStatus("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
