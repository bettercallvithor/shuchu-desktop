import NoCoursesPage from "@/features/course/pages/NoCoursesPage/NoCoursesPage";
import VaultRouter from "@/features/vault/VaultRouter";
import TitleBar from "@/shared/components/TitleBar/TitleBar";

/**
 * Starts the application, with the title bar over every page. This way, no page has to add its own,
 * and the user can always close the window, even before the first page shows. An opened vault shows
 * the "No courses yet" page next to its sidebar.
 */
function App() {
  return (
    <>
      <VaultRouter vaultContent={<NoCoursesPage />} />
      <TitleBar />
    </>
  );
}

export default App;
