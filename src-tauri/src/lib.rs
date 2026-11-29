//! Tauri shell: opens the window and answers the frontend's commands. Domain rules live in
//! `tempr-core`.

#[cfg(feature = "bindings")]
mod bindings;
mod commands;
#[cfg(debug_assertions)]
mod dev_route;
mod error;
mod theme;

use tauri::{AppHandle, Manager};

#[cfg(feature = "bindings")]
pub use bindings::export_bindings;

pub fn run() {
    let commands = commands::specta_builder();
    let built = tauri::Builder::default()
        // First, so a second launch hands over to the running tempr before anything else starts.
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show(app)))
        .invoke_handler(commands.invoke_handler())
        .setup(|app| {
            theme::follow_system(app);
            #[cfg(debug_assertions)]
            dev_route::open_from_env(app);
            // The config creates the window hidden, so it shows painted in the theme's colour.
            for window in app.webview_windows().into_values() {
                window.show()?;
            }
            Ok(())
        })
        .build(tauri::generate_context!());
    match built {
        Ok(app) => app.run(|_, _| {}),
        Err(error) => {
            eprintln!("tempr stopped: {error}");
            std::process::exit(1);
        }
    }
}

/// Brings the window back to the front, for a second launch of tempr.
fn show(app: &AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    if let Err(error) = window
        .unminimize()
        .and_then(|()| window.show())
        .and_then(|()| window.set_focus())
    {
        eprintln!("tempr: couldn't show the window: {error}");
    }
}
