import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "@/features/vault/components/SidebarItem/SidebarItem.module.scss";

type Props = {
  /** Shown before the label. */
  icon: LucideIcon;
  /** The name of the feature. */
  label: string;
  /** Shown at the end of the row, such as a button or a badge. Without it, nothing is. */
  children?: ReactNode;
};

/** The row of one feature in the sidebar. Every row has the same height, whatever is at its end. */
function SidebarItem({ icon: Icon, label, children }: Props) {
  return (
    <div className={styles.sidebarItem}>
      <Icon size={17} strokeWidth={1.6} nonScalingStroke />
      <h2>{label}</h2>
      {children}
    </div>
  );
}

export default SidebarItem;
