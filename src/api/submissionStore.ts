// In-memory store of everything submitted, so duplicates can be seen at
// GET /api/submissions. Restarting the dev server empties it.

export type Submission = {
  id: number;
  timestamp: string;
  [field: string]: unknown;
};

const submissions: Submission[] = [];

export const addSubmission = (submission: Submission) => {
  submissions.push(submission);
};

export const listSubmissions = (): Submission[] => [...submissions];

export const clearSubmissions = () => {
  submissions.length = 0;
};
