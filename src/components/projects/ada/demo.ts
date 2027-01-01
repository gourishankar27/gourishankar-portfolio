// Deterministic examples. No account, microphone, external model or persistent state.
export const modes = ["Normal", "Private", "Incognito"] as const;
export type Mode = (typeof modes)[number];
export function permissions(mode: Mode) {
  return {
    read: mode !== "Incognito",
    write: mode === "Normal",
    history:
      mode === "Normal"
        ? "Standard history"
        : mode === "Private"
          ? "Encrypted thread"
          : "Session only",
  };
}
export const voiceLimit = 5;
export const fragments = [
  "Order eight seedlings",
  "from the nursery",
  "before Friday.",
];
export function voiceState(quiet: number, continuous: boolean) {
  return continuous || quiet < voiceLimit ? "Listening" : "Ready to review";
}
export const lesson = "A square has 4 sides.";
export const answer = "4";
export const spanStart = lesson.indexOf(answer);
export const spanEnd = spanStart + answer.length;
export const recovery = [
  {
    title: "Ready to send",
    step: "Simulate timeout",
    note: "The client saves the request before sending. The example uses one request ID throughout.",
    calls: 0,
    replies: 0,
    code: "Ready",
  },
  {
    title: "The provider timed out",
    step: "Retry same request",
    note: "The server returned HTTP 502. Try the same request again without creating a second conversation turn.",
    calls: 1,
    replies: 0,
    code: "502 · Timeout",
  },
  {
    title: "Answer recorded",
    step: "Replay response",
    note: "Attempt two succeeded. Now request the completed result again and watch the attempt counter.",
    calls: 2,
    replies: 1,
    code: "200 · Completed",
  },
  {
    title: "Same answer, no extra call",
    step: "Start again",
    note: "The server returns the saved response. It does not run inference again or select new evidence.",
    calls: 2,
    replies: 1,
    code: "200 · Replayed",
  },
] as const;
