use tauri::{App, Manager};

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
