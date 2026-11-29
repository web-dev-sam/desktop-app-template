//! tempr's values and rules: what each thing the app works with is, and what each allows. No I/O,
//! clock, randomness, environment or Tauri: callers pass those values in, so every rule is testable
//! alone. Its direct dependencies are an allowlist (`just arch-check`).
