//! The commands the frontend calls. Each is `async` and does its work on a blocking worker
//! ([`on_worker`]): a sync command runs on the main thread and freezes the window while it works.

use serde::Serialize;
use specta::Type;

use crate::error::AppError;

/// Every command, for the invoke handler and for `just bindings`.
pub(crate) fn specta_builder() -> tauri_specta::Builder<tauri::Wry> {
    tauri_specta::Builder::new()
        .commands(tauri_specta::collect_commands![app_info])
        .error_handling(tauri_specta::ErrorHandlingMode::Result)
}

/// What the about line shows.
#[derive(Debug, PartialEq, Eq, Serialize, Type)]
pub(crate) struct AppInfo {
    name: String,
    version: String,
}

/// The app's name and version.
#[tauri::command]
#[specta::specta]
pub(crate) async fn app_info(app: tauri::AppHandle) -> Result<AppInfo, AppError> {
    on_worker(move || {
        let package = &app.package_info();
        Ok(AppInfo {
            name: package.name.clone(),
            version: package.version.to_string(),
        })
    })
    .await
}

/// Runs `work` on a blocking worker thread.
pub(crate) async fn on_worker<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, AppError> + Send + 'static,
) -> Result<T, AppError> {
    tauri::async_runtime::spawn_blocking(work)
        .await
        .unwrap_or(Err(AppError::WorkerStopped))
}
