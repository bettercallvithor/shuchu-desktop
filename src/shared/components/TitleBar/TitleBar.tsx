import { error as logError } from "@tauri-apps/plugin-log";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useActionLock } from "@/shared/hooks/useActionLock";
import styles from "@/shared/components/TitleBar/TitleBar.module.scss";

/** The second button, by whether the window is maximized. */
const maximizeButtons = {
  false: { label: "Maximize", icon: Square },
  true: { label: "Restore", icon: Copy },
};

/**
 * Shuchu's title bar, in place of the system's: it moves the window, and its buttons minimize,
 * maximize, restore and close it. On Linux, it also draws a line around the window.
 */
function TitleBar() {
  const [maximized, setMaximized] = useState(false);
  const runOnce = useActionLock();
  const { label, icon: MaximizeIcon } = maximizeButtons[`${maximized}`];
  // Windows gives the window a shadow, so only Linux needs the line.
  const hasEdge = navigator.userAgent.includes("Linux") && !maximized;

  useEffect(() => {
    const appWindow = getCurrentWindow();

    function report(error: unknown) {
      // There is nowhere else to report that the log failed.
      logError(`The title bar can't follow the window: ${error}`).catch(() => {});
    }

    async function updateMaximized() {
      setMaximized(await appWindow.isMaximized());
    }

    const listening = appWindow.onResized(() => updateMaximized().catch(report));
    updateMaximized().catch(report);

    // Waits for the listening to start, so it also stops when the bar goes away before that.
    return () => {
      listening.then((stop) => stop()).catch(report);
    };
  }, []);

  return (
    <>
      <div className={styles.titleBar} data-tauri-drag-region>
        <button
          type="button"
          className={styles.button}
          aria-label="Minimize"
          onClick={() => runOnce(() => getCurrentWindow().minimize())}
        >
          <Minus size={14} strokeWidth={1.3} nonScalingStroke />
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label={label}
          onClick={() => runOnce(() => getCurrentWindow().toggleMaximize())}
        >
          <MaximizeIcon size={14} strokeWidth={1.3} nonScalingStroke />
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label="Close"
          onClick={() => runOnce(() => getCurrentWindow().close())}
        >
          <X size={14} strokeWidth={1.3} nonScalingStroke />
        </button>
      </div>
      
      {/* A line that shows where the window ends. Screen readers skip it, as it's only decoration. */}
      {hasEdge && <div className={styles.edge} aria-hidden="true" />}
    </>
  );
}

export default TitleBar;
