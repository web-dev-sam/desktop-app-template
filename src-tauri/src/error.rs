use serde::Serialize;
use specta::Type;

/// What a command answers instead of its result. The frontend turns each kind into one sentence for
/// the person (`frontend/src/backend/call.ts`), so a new variant fails its typecheck until it has one.
#[derive(Debug, Serialize, Type)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub(crate) enum AppError {
    /// The worker thread running the command stopped before it answered.
    WorkerStopped,
}
