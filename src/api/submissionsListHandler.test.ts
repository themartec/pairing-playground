import { beforeEach, describe, expect, it, vi } from "vitest";
import { addSubmission, clearSubmissions } from "./submissionStore";
import submissionsListHandler from "./submissionsListHandler";

describe("submissionsListHandler", () => {
  beforeEach(() => {
    clearSubmissions();
  });

  it("lists every stored submission with a count", () => {
    const first = { id: 1, timestamp: "t1", message: "one" };
    const second = { id: 2, timestamp: "t2", message: "two" };
    addSubmission(first);
    addSubmission(second);
    const json = vi.fn();

    submissionsListHandler({} as any, { json } as any);

    expect(json).toHaveBeenCalledWith({
      count: 2,
      submissions: [first, second],
    });
  });

  it("returns an empty list when nothing was submitted", () => {
    const json = vi.fn();

    submissionsListHandler({} as any, { json } as any);

    expect(json).toHaveBeenCalledWith({ count: 0, submissions: [] });
  });
});
