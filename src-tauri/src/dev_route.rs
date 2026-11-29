//! Debug builds open at a start route given from outside, so `just shot` shows any page without
//! clicking its way there: `TEMPR_DEV_ROUTE=/settings`. The app's asset protocol answers every
//! address with `index.html`, and the frontend's router takes it from there.

use tauri::{App, Manager};

/// The window opens at `TEMPR_DEV_ROUTE` instead of `/`.
pub fn open_from_env(app: &App) {
    let Ok(route) = std::env::var("TEMPR_DEV_ROUTE") else {
        return;
    };
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let opened = window.url().and_then(|base| {
        let url = base.join(&route).map_err(tauri::Error::InvalidUrl)?;
        // `tauri://` is not a special scheme, so `Url::origin` never compares equal: compare the parts.
        if (url.scheme(), url.host_str(), url.port())
            != (base.scheme(), base.host_str(), base.port())
        {
            eprintln!("tempr: {route} is not an address in the app");
            return Ok(());
        }
        window.navigate(url)
    });
    if let Err(error) = opened {
        eprintln!("tempr: couldn't open {route}: {error}");
    }
}
