import { Request, Response } from "express";
import { addSubmission, type Submission } from "./submissionStore.ts";

type UserData = {
  success: boolean;
  message: string;
  submissionId: number;
  data: Submission;
  server: string;
};

const dataSubmitHandler = async (
  req: Request & { hostname: string },
  res: Response<UserData>,
) => {
  const submission: Submission = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...req.body,
  };
  addSubmission(submission);

  res.json({
    success: true,
    message: "Form submitted successfully!",
    submissionId: submission.id,
    data: submission,
    server: req.hostname,
  });
};

export default dataSubmitHandler;
