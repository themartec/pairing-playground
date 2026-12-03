import { Request, Response } from "express";
import { listSubmissions, type Submission } from "./submissionStore.ts";

type SubmissionsList = {
  count: number;
  submissions: Submission[];
};

const submissionsListHandler = (
  _req: Request,
  res: Response<SubmissionsList>,
) => {
  const submissions = listSubmissions();
  res.json({ count: submissions.length, submissions });
};

export default submissionsListHandler;
