fn main() {
    #[cfg(target_os = "linux")]
    {
        // webkit2gtk's DMA-BUF renderer crashes GTK on Wayland with the NVIDIA driver (Error 71).
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
            set_env_before_threads("WEBKIT_DISABLE_DMABUF_RENDERER", Some("1".as_ref()));
        }
        #[cfg(debug_assertions)]
        keep_cargo_libraries_from_started_programs();
    }
    tempr_lib::run();
}

#[cfg(target_os = "linux")]
fn set_env_before_threads(key: &str, value: Option<&std::ffi::OsStr>) {
    #[expect(
        unsafe_code,
        reason = "set_var and remove_var before any thread exists"
    )]
    // SAFETY: called only from the start of `main`, before any other thread can read the environment.
    unsafe {
        match value {
            Some(value) => std::env::set_var(key, value),
            None => std::env::remove_var(key),
        }
    }
}

#[cfg(all(target_os = "linux", debug_assertions))]
fn keep_cargo_libraries_from_started_programs() {
    use std::path::Path;
    let Some(value) = std::env::var_os("LD_LIBRARY_PATH") else {
        return;
    };
    let target = std::env::current_exe().ok().and_then(|exe| {
        exe.ancestors()
            .find(|dir| dir.ends_with("target"))
            .map(Path::to_path_buf)
    });
    let is_from_cargo = |entry: &Path| {
        target
            .as_deref()
            .is_some_and(|target| entry.starts_with(target))
            || entry
                .components()
                .any(|part| part.as_os_str() == "toolchains")
    };
    let kept: Vec<_> = std::env::split_paths(&value)
        .filter(|entry| !is_from_cargo(entry))
        .collect();
    let joined = std::env::join_paths(&kept)
        .ok()
        .filter(|_| !kept.is_empty());
    set_env_before_threads("LD_LIBRARY_PATH", joined.as_deref());
}
