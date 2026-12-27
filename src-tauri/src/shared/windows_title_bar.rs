use std::error::Error;
use tauri::WebviewWindow;
use windows::Win32::{
    Foundation::COLORREF,
    Graphics::Dwm::{DWMWA_CAPTION_COLOR, DWMWA_TEXT_COLOR, DwmSetWindowAttribute},
};

// The same colors as the page's, `--color-page` (#f4f0e6) and `--color-ink` (#1b1a17) in
// `src/styles/base.css`. Windows takes them in the opposite order: blue, green and red.
const PAGE_COLOR: COLORREF = COLORREF(0x00e6f0f4);
const INK_COLOR: COLORREF = COLORREF(0x00171a1b);

/// Gives the window's title bar the colors of the page. It fails before Windows 11, which can't
/// change them, and the bar stays as it was.
///
/// # Arguments
///
/// - `window`: the window whose title bar changes. That's the bar that Windows draws above the
///   page, which the page's styles don't reach.
pub(crate) fn color_title_bar(window: &WebviewWindow) -> Result<(), Box<dyn Error>> {
    let hwnd = window.hwnd()?;
    for (attribute, color) in [
        (DWMWA_CAPTION_COLOR, PAGE_COLOR),
        (DWMWA_TEXT_COLOR, INK_COLOR),
    ] {
        // SAFETY: the pointer and the size are of `color`, which lives until the call ends.
        unsafe {
            DwmSetWindowAttribute(
                hwnd,
                attribute,
                (&raw const color).cast(),
                size_of::<COLORREF>() as u32,
            )?;
        }
    }
    Ok(())
}
