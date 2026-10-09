import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FileText,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Settings,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type {
  ProblemDetail,
  RunResponse,
  Submission,
  SubmissionCreated,
  TemplateLanguage,
} from '@/types/api';

const difficultyColors = {
  easy: "bg-success-soft text-difficulty-easy",
  medium: "bg-accent-soft text-difficulty-medium",
  hard: "bg-destructive/10 text-difficulty-hard",
};

export default function ProblemSolve() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [language, setLanguage] = useState<TemplateLanguage>("python");
  const [code, setCode] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [showHints, setShowHints] = useState(false);
  const [runResults, setRunResults] = useState<RunResponse["results"] | null>(null);
  const [submissionResult, setSubmissionResult] = useState<Submission | null>(null);
  const [outputError, setOutputError] = useState<string | null>(null);

  const { data: problemData, isLoading, isError, error } = useQuery({
    queryKey: ["problem", slug],
    queryFn: () => apiFetch<ProblemDetail>(`/api/problems/${encodeURIComponent(slug ?? "")}`),
    enabled: Boolean(slug),
  });
  const { data: submissions = [], isLoading: submissionsLoading } = useQuery({
    queryKey: ["problem-submissions", slug],
    queryFn: () => apiFetch<Submission[]>(`/api/problems/${encodeURIComponent(slug ?? "")}/submissions`),
    enabled: Boolean(slug && user),
  });

  useEffect(() => {
    if (problemData) {
      const timeout = window.setTimeout(() => {
        setCode(problemData.templates[language] ?? "");
      });
      return () => window.clearTimeout(timeout);
    }
  }, [problemData, language]);

  const requireLogin = () => {
    if (!localStorage.getItem("access_token")) {
      navigate("/login");
      return false;
    }
    return true;
  };

  const runMutation = useMutation({
    mutationFn: () => apiFetch<RunResponse>(`/api/problems/${slug}/run`, {
      method: "POST",
      body: JSON.stringify({ language, code }),
    }),
    onMutate: () => {
      setRunResults(null);
      setSubmissionResult(null);
      setOutputError(null);
    },
    onSuccess: (response) => setRunResults(response.results),
    onError: (error) => setOutputError(error instanceof Error ? error.message : String(error)),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const created = await apiFetch<SubmissionCreated>(`/api/problems/${slug}/submit`, {
        method: "POST",
        body: JSON.stringify({ language, code }),
      });

      const startedAt = Date.now();
      while (Date.now() - startedAt < 60_000) {
        const submission = await apiFetch<Submission>(`/api/submissions/${created.submission_id}`);
        if (submission.verdict !== "Pending") return submission;
        await new Promise((resolve) => window.setTimeout(resolve, 700));
      }

      throw new Error("Submission timed out while waiting for a verdict.");
    },
    onMutate: () => {
      setRunResults(null);
      setSubmissionResult(null);
      setOutputError(null);
    },
    onSuccess: (submission) => {
      setSubmissionResult(submission);
      void queryClient.invalidateQueries({ queryKey: ["problems"] });
    },
    onError: (error) => setOutputError(error instanceof Error ? error.message : String(error)),
  });

  const isRunning = runMutation.isPending || submitMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <p className="text-muted-foreground">Loading problem...</p>
      </div>
    );
  }

  if (isError || !problemData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Problem not found</h1>
          <p className="mt-2 text-muted-foreground">
            {error instanceof Error ? error.message : "The selected problem no longer exists."}
          </p>
          <Button className="mt-4" asChild>
            <Link to="/problems">Back to problems</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleLanguageChange = (value: string) => {
    setLanguage(value as TemplateLanguage);
  };

  const handleRun = () => {
    if (requireLogin()) runMutation.mutate();
  };

  const handleSubmit = () => {
    if (requireLogin()) submitMutation.mutate();
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b border-border-subtle bg-card px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/problems">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <span className="font-semibold">{problemData.title}</span>
            <Badge className={`${difficultyColors[problemData.difficulty]} capitalize`}>
              {problemData.difficulty}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <ChevronRight className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Problem Description */}
        <div className="w-1/2 overflow-auto border-r border-border-subtle">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <div className="sticky top-0 z-10 border-b border-border-subtle bg-card">
              <TabsList className="h-12 w-full justify-start rounded-none border-0 bg-transparent px-4">
                <TabsTrigger
                  value="description"
                  className="gap-2 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  <FileText className="h-4 w-4" />
                  Description
                </TabsTrigger>
                <TabsTrigger
                  value="solutions"
                  className="gap-2 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  <Code2 className="h-4 w-4" />
                  Solutions
                </TabsTrigger>
                <TabsTrigger
                  value="submissions"
                  className="gap-2 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Submissions
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="description" className="m-0 p-6">
              {/* Problem Info */}
              <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>~15 min</span>
                </div>
                <span>•</span>
                <span>{problemData.topic}</span>
              </div>

              {/* Description */}
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-line text-foreground">{problemData.description}</p>
              </div>

              {/* Examples */}
              <div className="mt-8 space-y-4">
                {problemData.examples.map((example, i) => (
                  <div key={i} className="rounded-xl border border-border-subtle bg-code-bg p-4">
                    <div className="mb-2 text-sm font-medium">Example {i + 1}:</div>
                    <div className="space-y-2 font-mono text-sm">
                      <div>
                        <span className="text-muted-foreground">Input: </span>
                        <span>{example.input}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Output: </span>
                        <span>{example.output}</span>
                      </div>
                      {example.explanation && (
                        <div>
                          <span className="text-muted-foreground">Explanation: </span>
                          <span>{example.explanation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Constraints */}
              <div className="mt-8">
                <h3 className="mb-3 font-semibold">Constraints:</h3>
                <ul className="space-y-1 font-mono text-sm">
                  {problemData.constraints.map((constraint, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                      <code>{String(constraint)}</code>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Hints */}
              <div className="mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHints(!showHints)}
                  className="gap-2"
                >
                  <Lightbulb className="h-4 w-4" />
                  {showHints ? "Hide Hints" : "Show Hints"}
                </Button>
                {showHints && (
                  <div className="mt-4 space-y-2">
                    {problemData.hints.map((hint, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-accent/20 bg-accent-soft p-3 text-sm"
                      >
                        <span className="font-medium">Hint {i + 1}: </span>
                        {String(hint)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="solutions" className="m-0 p-6">
              <p className="text-muted-foreground">Solutions will appear here after you solve the problem.</p>
            </TabsContent>

            <TabsContent value="submissions" className="m-0 p-6">
              {!user && <p className="text-muted-foreground">Sign in to view your submissions.</p>}
              {user && submissionsLoading && <p className="text-muted-foreground">Loading submissions...</p>}
              {user && !submissionsLoading && submissions.length === 0 && <p className="text-muted-foreground">No submissions yet.</p>}
              {user && submissions.length > 0 && (
                <div className="overflow-hidden rounded-lg border border-border-subtle">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr><th className="p-3">Verdict</th><th className="p-3">Language</th><th className="p-3">Runtime</th><th className="p-3">Memory</th><th className="p-3">Time</th></tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {submissions.map((submission) => (
                        <tr key={submission.id} className="cursor-pointer hover:bg-secondary/50" onClick={() => {
                          if (submission.code) setCode(submission.code);
                          setLanguage(submission.language as TemplateLanguage);
                        }}>
                          <td className={`p-3 font-medium ${submission.verdict === "Accepted" ? "text-success" : submission.verdict === "Pending" ? "text-muted-foreground" : "text-destructive"}`}>{submission.verdict}</td>
                          <td className="p-3 uppercase">{submission.language}</td>
                          <td className="p-3">{submission.runtime_ms ?? "-"} ms</td>
                          <td className="p-3">{submission.memory_kb ?? "-"} KB</td>
                          <td className="p-3">{new Date(submission.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="flex w-1/2 flex-col">
          {/* Editor Header */}
          <div className="flex h-12 items-center justify-between border-b border-border-subtle bg-card px-4">
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-[160px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={() => setCode(problemData.templates[language] ?? "")}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>

          {/* Code Editor */}
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value ?? "")}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                automaticLayout: true,
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          {/* Output Panel */}
          {(runResults || submissionResult || outputError || isRunning) && (
            <div className="max-h-64 min-h-24 overflow-y-auto border-t border-border-subtle bg-code-bg p-4">
              {isRunning && <p className="font-mono text-sm">Running...</p>}
              {outputError && <p className="font-mono text-sm text-destructive">{outputError}</p>}
              {runResults?.length === 1 && runResults[0].status === "Compilation Error" && (
                <div className="space-y-2">
                  <p className="font-medium text-destructive">Compilation Error</p>
                  <pre className="whitespace-pre-wrap font-mono text-sm text-destructive">
                    {runResults[0].compile_output || runResults[0].stderr || runResults[0].status}
                  </pre>
                </div>
              )}
              {runResults && (
                <div className="space-y-4 font-mono text-sm">
                  {!(runResults.length === 1 && runResults[0].status === "Compilation Error") && runResults.map((result, index) => (
                    <div key={index} className="space-y-1">
                      <p className={result.passed === true ? "text-success" : result.passed === false ? "text-destructive" : "text-foreground"}>
                        Test Case {index + 1}: {result.passed === true ? "Passed" : result.passed === false ? "Failed" : result.status}
                      </p>
                      {result.stdout && <p>stdout: {result.stdout}</p>}
                      {result.expected_output && <p>expected: {result.expected_output}</p>}
                      {result.stderr && <p className="text-destructive">stderr: {result.stderr}</p>}
                      {result.compile_output && <p className="text-destructive">compile: {result.compile_output}</p>}
                    </div>
                  ))}
                </div>
              )}
              {submissionResult && (
                <div className="space-y-2 font-mono text-sm">
                  <p className={submissionResult.verdict === "Accepted" ? "text-success" : "text-destructive"}>
                    {submissionResult.verdict}
                  </p>
                  <p>Tests: {submissionResult.passed_count}/{submissionResult.total_count}</p>
                  {submissionResult.verdict === "Wrong Answer" && submissionResult.failed_test_index !== null && (
                    <p>Failed on test {submissionResult.failed_test_index + 1}</p>
                  )}
                  {submissionResult.verdict === "Internal Error" ? (
                    <p className="font-sans text-muted-foreground">Something went wrong on our side. Please try again.</p>
                  ) : null}
                  {["Compilation Error", "Runtime Error", "Time Limit Exceeded"].includes(submissionResult.verdict) && submissionResult.error_message && (
                    <pre className="whitespace-pre-wrap font-mono text-sm">{submissionResult.error_message}</pre>
                  )}
                  {submissionResult.verdict === "Accepted" && (
                    <>
                      <p>Runtime: {submissionResult.runtime_ms ?? "-"} ms</p>
                      <p>Memory: {submissionResult.memory_kb ?? "-"} KB</p>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex h-14 items-center justify-between border-t border-border-subtle bg-card px-4">
            <div className="text-sm text-muted-foreground">
              {isRunning ? "Running..." : "Ready"}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleRun} disabled={isRunning}>
                <Play className="mr-2 h-4 w-4" />
                Run
              </Button>
              <Button onClick={handleSubmit} disabled={isRunning}>
                <Send className="mr-2 h-4 w-4" />
                Submit
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}