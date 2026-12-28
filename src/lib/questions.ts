import data from "./questions.json";

export type Question = {
  id: string;
  title: string;
  topic: string;
  prompt: string;
  hint: string;
  starter: string;
  tests: string[][];
};

export const questions: Question[] = data.map((q) => ({
  id: q.fn.replaceAll("_", "-"),
  title: q.title,
  topic: q.topic,
  prompt: q.prompt,
  hint: q.hint,
  starter: `def ${q.fn}(${q.params}):\n    # Write your code here\n    pass\n`,
  tests: q.tests,
}));

export const topics = [...new Set(questions.map((q) => q.topic))];

export const findQuestion = (id: string) => questions.find((q) => q.id === id);
