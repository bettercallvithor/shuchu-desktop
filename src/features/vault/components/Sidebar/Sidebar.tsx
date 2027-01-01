import { BookOpen, Calendar, Download, Plus } from "lucide-react";
import noCourses from "@/assets/vault/no-courses.svg";
import BrandLogo from "@/features/vault/components/BrandLogo/BrandLogo";
import styles from "@/features/vault/components/Sidebar/Sidebar.module.scss";
import SidebarItem from "@/features/vault/components/SidebarItem/SidebarItem";
import VaultPath from "@/features/vault/components/VaultPath/VaultPath";
import Badge from "@/shared/components/Badge/Badge";
import Button from "@/shared/components/Button/Button";
import IconButton from "@/shared/components/IconButton/IconButton";

type Props = {
  /** The path of the opened vault as the user sees it, with `~` for the home folder. */
  shownPath: string;
  /** Called when the user clicks the path, to go back to "Your vaults". */
  onGoBack: () => void;
};

/** The left side of an opened vault, which says which vault it is and that it has no courses yet. */
function Sidebar({ shownPath, onGoBack }: Props) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.content}>
        <BrandLogo size="small" />
        <div className={styles.path}>
          <VaultPath shownPath={shownPath} onGoBack={onGoBack} />
        </div>

        <div className={styles.items}>
          <SidebarItem icon={Calendar} label="Calendar" muted>
            <Badge variant="filled" label="SOON" />
          </SidebarItem>
          <SidebarItem icon={BookOpen} label="Courses">
            <IconButton icon={Plus} ariaLabel="Create a course" iconSize={16} iconLine={1.8} />
          </SidebarItem>
        </div>

        <img className={styles.emptyCircle} src={noCourses} alt="" />
        <p className={styles.emptyTitle}>No courses yet</p>
        <p className={styles.emptyText}>A course holds your folders and lessons.</p>
      </div>

      <div className={styles.bottom}>
        <Button align="left" icon={Download} label="Import course" />
      </div>
    </aside>
  );
}

export default Sidebar;
