export function inspect(text) {
  const { at, jobs } = JSON.parse(text);
  if (!Number.isFinite(at) || !Array.isArray(jobs))
    throw Error("Expected a Relay snapshot");
  return jobs.map(({ id, state, attempts, due }) => {
    if (
      typeof id !== "string" ||
      !["ready", "leased", "done", "dead"].includes(state) ||
      !Number.isInteger(attempts) ||
      !Number.isFinite(due)
    )
      throw Error("Invalid job");
    return {
      id,
      state,
      attempts,
      secondsFromSnapshot: Math.round(due - at),
      condition:
        state === "ready"
          ? due <= at
            ? "Available"
            : "Backoff"
          : state === "leased"
            ? due <= at
              ? "Expired"
              : "Active"
            : state === "dead"
              ? "Dead letter"
              : "Complete",
    };
  });
}
export const sample = JSON.stringify(
  {
    at: 100,
    jobs: ["done", "dead", "leased", "ready", "ready", "leased"].map(
      (state, i) => ({
        id: ["receipt", "thumbnail", "archive", "digest", "summary", "index"][
          i
        ],
        state,
        attempts: [1, 3, 2, 0, 1, 1][i],
        due: [20, 60, 82, 98, 102, 143][i],
      }),
    ),
  },
  null,
  2,
);
