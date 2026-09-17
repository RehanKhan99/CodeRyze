import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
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
import { getProblemById } from '@/data/app-data';

const defaultCodeTemplates: Record<string, string> = {
  typescript: `function twoSum(nums: number[], target: number): number[] {
  // Write your solution here
  return [];
}`,
  javascript: `function twoSum(nums, target) {
  // Write your solution here
  return [];
}`,
  python: `def two_sum(nums, target):
    # Write your solution here
    return []`,
  java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        return new int[]{};
    }
}`,
  cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your solution here
        return {};
    }
};`,
};

const difficultyColors = {
  easy: "bg-success-soft text-difficulty-easy",
  medium: "bg-accent-soft text-difficulty-medium",
  hard: "bg-destructive/10 text-difficulty-hard",
};

export default function ProblemSolve() {
  const { id } = useParams();
  const problemData = getProblemById(id ?? '1') ?? getProblemById(1);

  const [language, setLanguage] = useState("typescript");
  const [code, setCode] = useState(defaultCodeTemplates["typescript"]);
  const [activeTab, setActiveTab] = useState("description");
  const [showHints, setShowHints] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  if (!problemData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Problem not found</h1>
          <p className="mt-2 text-muted-foreground">The selected problem no longer exists.</p>
          <Button className="mt-4" asChild>
            <Link to="/problems">Back to problems</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    setCode(defaultCodeTemplates[value]);
  };

  const handleRun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setOutput("Running test cases...\n\nTest Case 1: ✓ Passed\nTest Case 2: ✓ Passed\nTest Case 3: ✓ Passed\n\nAll test cases passed!");
      setIsRunning(false);
    }, 1500);
  };

  const handleSubmit = () => {
    setIsRunning(true);
    setTimeout(() => {
      setOutput("Submitting solution...\n\n🎉 Accepted!\n\nRuntime: 72 ms (beats 85%)\nMemory: 42.5 MB (beats 70%)");
      setIsRunning(false);
    }, 2000);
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
                <span>•</span>
                <span>{problemData.acceptance} acceptance</span>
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
                      <code>{constraint}</code>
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
                        {hint}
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
              <p className="text-muted-foreground">Your submission history will appear here.</p>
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
                <SelectItem value="typescript">TypeScript</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={() => setCode(defaultCodeTemplates[language])}>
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
          {output && (
            <div className="h-40 overflow-auto border-t border-border-subtle bg-code-bg p-4">
              <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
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