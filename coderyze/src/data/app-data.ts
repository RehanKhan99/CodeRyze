export type Difficulty = 'easy' | 'medium' | 'hard';
export type Status = 'solved' | 'attempted' | 'todo';

export interface Problem {
  id: number;
  title: string;
  difficulty: Difficulty;
  topic: string;
  acceptance: string;
  status: Status;
  description: string;
  examples: Array<{ input: string; output: string; explanation?: string | null }>;
  constraints: string[];
  hints: string[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  college: string;
  solved: number;
  streak: number;
  rating: number;
  change: number;
}

export const appData = {
  user: {
    name: 'Alex',
    streak: 12,
    problemsSolved: 47,
    totalProblems: 500,
    currentLevel: 'Intermediate',
    xp: 2450,
    xpToNext: 3000,
  },
  navLinks: [
    { href: '/problems', label: 'Problems' },
    { href: '/contests', label: 'Contests' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ],
  problems: [
    {
      id: 1,
      title: 'Two Sum',
      difficulty: 'easy',
      topic: 'Arrays',
      acceptance: '48%',
      status: 'solved',
      description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
      examples: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
        { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
        { input: 'nums = [3,3], target = 6', output: '[0,1]' },
      ],
      constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Only one valid answer exists.'],
      hints: ['A brute force nested loop is simple but slow.', 'Use a hash map to track seen values and indices.'],
    },
    {
      id: 2,
      title: 'Valid Parentheses',
      difficulty: 'easy',
      topic: 'Stack',
      acceptance: '42%',
      status: 'solved',
      description: 'Determine whether a given string containing parentheses is valid.',
      examples: [
        { input: 's = "()"', output: 'true' },
        { input: 's = "([)]"', output: 'false' },
      ],
      constraints: ['1 <= s.length <= 10^4', 's consists only of parentheses characters.'],
      hints: ['Use a stack or counter to track open brackets.'],
    },
    {
      id: 3,
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'medium',
      topic: 'Sliding Window',
      acceptance: '33%',
      status: 'todo',
      description: 'Find the length of the longest substring without repeating characters.',
      examples: [
        { input: 's = "abcabcbb"', output: '3' },
        { input: 's = "bbbbb"', output: '1' },
      ],
      constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
      hints: ['Sliding window with a hash set is an efficient approach.'],
    },
    {
      id: 4,
      title: 'Median of Two Sorted Arrays',
      difficulty: 'hard',
      topic: 'Binary Search',
      acceptance: '35%',
      status: 'todo',
      description: 'Find the median of two sorted arrays with optimal time complexity.',
      examples: [
        { input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000' },
        { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.50000' },
      ],
      constraints: ['Arrays are sorted in non-decreasing order.', 'Complexity target: O(log(m+n)).'],
      hints: ['Think in terms of partitioning the arrays.'],
    },
    {
      id: 5,
      title: 'Merge Two Sorted Lists',
      difficulty: 'easy',
      topic: 'Linked List',
      acceptance: '60%',
      status: 'solved',
      description: 'Merge two sorted linked lists into one sorted linked list.',
      examples: [
        { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' },
      ],
      constraints: ['The number of nodes in both lists is in the range [0, 50].'],
      hints: ['Compare the heads and recurse or iterate.'],
    },
    {
      id: 6,
      title: 'Maximum Subarray',
      difficulty: 'medium',
      topic: 'Dynamic Programming',
      acceptance: '50%',
      status: 'attempted',
      description: 'Find the contiguous subarray with the largest sum.',
      examples: [
        { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6' },
      ],
      constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
      hints: ["Kadane's algorithm is ideal here."],
    },
  ],
  recommendedProblems: [
    { id: 1, title: 'Two Sum', difficulty: 'easy', topic: 'Arrays', acceptance: '48%' },
    { id: 2, title: 'Valid Parentheses', difficulty: 'easy', topic: 'Stack', acceptance: '42%' },
    { id: 3, title: 'Merge Intervals', difficulty: 'medium', topic: 'Sorting', acceptance: '45%' },
    { id: 4, title: 'Binary Search', difficulty: 'easy', topic: 'Binary Search', acceptance: '55%' },
  ],
  recentActivity: [
    { type: 'solved', problem: 'Reverse Linked List', time: '2 hours ago' },
    { type: 'attempted', problem: 'LRU Cache', time: '5 hours ago' },
    { type: 'solved', problem: 'Climbing Stairs', time: '1 day ago' },
  ],
  contests: [
    {
      id: 1,
      name: 'Weekly Contest #42',
      date: 'Jan 15, 2024',
      time: '10:00 AM IST',
      duration: '2 hours',
      participants: 1234,
      difficulty: 'intermediate',
      status: 'live',
      problems: 4,
    },
    {
      id: 2,
      name: 'Beginner Challenge',
      date: 'Jan 18, 2024',
      time: '6:00 PM IST',
      duration: '1.5 hours',
      participants: 856,
      difficulty: 'beginner',
      status: 'upcoming',
      problems: 3,
    },
    {
      id: 3,
      name: 'DSA Marathon',
      date: 'Jan 22, 2024',
      time: '9:00 AM IST',
      duration: '3 hours',
      participants: 2100,
      difficulty: 'advanced',
      status: 'upcoming',
      problems: 5,
    },
    {
      id: 4,
      name: 'College Coding Cup',
      date: 'Jan 25, 2024',
      time: '4:00 PM IST',
      duration: '2 hours',
      participants: 1500,
      difficulty: 'intermediate',
      status: 'upcoming',
      problems: 4,
    },
    {
      id: 5,
      name: 'Weekly Contest #41',
      date: 'Jan 8, 2024',
      time: '10:00 AM IST',
      duration: '2 hours',
      participants: 1456,
      difficulty: 'intermediate',
      status: 'ended',
    },
    {
      id: 6,
      name: 'New Year Challenge',
      date: 'Jan 1, 2024',
      time: '12:00 PM IST',
      duration: '2.5 hours',
      participants: 2890,
      difficulty: 'beginner',
      status: 'ended',
    },
  ],
  leaderboard: {
    global: [
      { rank: 1, name: 'Arjun Sharma', college: 'IIT Bombay', solved: 342, streak: 45, rating: 2450, change: 12 },
      { rank: 2, name: 'Priya Patel', college: 'IIT Delhi', solved: 318, streak: 38, rating: 2380, change: -5 },
      { rank: 3, name: 'Rahul Kumar', college: 'NIT Trichy', solved: 305, streak: 52, rating: 2320, change: 8 },
      { rank: 4, name: 'Ananya Singh', college: 'BITS Pilani', solved: 298, streak: 30, rating: 2280, change: 15 },
      { rank: 5, name: 'Vikram Reddy', college: 'IIT Madras', solved: 285, streak: 28, rating: 2240, change: -2 },
      { rank: 6, name: 'Sneha Gupta', college: 'IIT Kanpur', solved: 278, streak: 35, rating: 2190, change: 6 },
      { rank: 7, name: 'Aditya Joshi', college: 'IIIT Hyderabad', solved: 265, streak: 22, rating: 2150, change: 0 },
      { rank: 8, name: 'Kavya Nair', college: 'NIT Warangal', solved: 252, streak: 41, rating: 2100, change: 10 },
      { rank: 9, name: 'Rohan Mehra', college: 'IIT Kharagpur', solved: 248, streak: 19, rating: 2060, change: -8 },
      { rank: 10, name: 'Ishita Verma', college: 'DTU Delhi', solved: 235, streak: 25, rating: 2020, change: 4 },
    ],
    weekly: [
      { rank: 1, name: 'Kavya Nair', college: 'NIT Warangal', solved: 28, streak: 7, rating: 2100, change: 25 },
      { rank: 2, name: 'Rahul Kumar', college: 'NIT Trichy', solved: 25, streak: 7, rating: 2320, change: 18 },
      { rank: 3, name: 'Arjun Sharma', college: 'IIT Bombay', solved: 22, streak: 7, rating: 2450, change: 12 },
      { rank: 4, name: 'Sneha Gupta', college: 'IIT Kanpur', solved: 20, streak: 7, rating: 2190, change: 10 },
      { rank: 5, name: 'Ananya Singh', college: 'BITS Pilani', solved: 18, streak: 6, rating: 2280, change: 8 },
    ],
  },
} as const;

export const getProblemById = (id: string | number) =>
  appData.problems.find((problem) => problem.id === Number(id));