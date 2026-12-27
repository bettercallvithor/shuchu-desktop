import { useEffect, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import styles from "@/features/launch/components/Footer/Footer.module.scss";

/** Says that Shuchu is free and open source, followed by the app's version when it can be read. */
function Footer() {
  // Empty until the version is known, so the centered text never shifts.
  const [footer, setFooter] = useState("");

  useEffect(() => {
    getVersion().then(
      (version) => setFooter(`Free and open source · v${version} beta`),
      () => setFooter("Free and open source"),
    );
  }, []);

  return <footer className={styles.footer}>{footer}</footer>;
}

export default Footer;
