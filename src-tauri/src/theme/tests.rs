use super::{Color, DARK, LIGHT};

const STYLES: &str = include_str!("../../../frontend/src/styles.css");

fn format_background_line(Color(red, green, blue, _): Color) -> String {
    format!("--background: #{red:02x}{green:02x}{blue:02x};")
}

#[test]
fn window_colours_match_the_page_background() {
    for color in [LIGHT, DARK] {
        let line = format_background_line(color);
        assert!(STYLES.contains(&line), "styles.css lacks `{line}`");
    }
}
