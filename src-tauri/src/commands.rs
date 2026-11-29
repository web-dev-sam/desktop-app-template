use serde::Serialize;
use specta::Type;

use crate::error::AppError;

pub(crate) fn create_specta_builder() -> tauri_specta::Builder<tauri::Wry> {
    tauri_specta::Builder::new()
        .commands(tauri_specta::collect_commands![get_name_and_version])
        .error_handling(tauri_specta::ErrorHandlingMode::Result)
}

#[derive(Debug, PartialEq, Eq, Serialize, Type)]
pub(crate) struct NameAndVersion {
    name: String,
    version: String,
}

#[tauri::command]
#[specta::specta]
async fn get_name_and_version(app: tauri::AppHandle) -> Result<NameAndVersion, AppError> {
    run_on_worker(move || {
        let package = &app.package_info();
        Ok(NameAndVersion {
            name: package.name.clone(),
            version: package.version.to_string(),
        })
    })
    .await
}

// A sync command would run on the main thread and freeze the window while it works.
async fn run_on_worker<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, AppError> + Send + 'static,
) -> Result<T, AppError> {
    tauri::async_runtime::spawn_blocking(work)
        .await
        .unwrap_or(Err(AppError::WorkerStopped))
}
