import { StoreProvider, useStore } from './lib/store';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { ChapterPage } from './pages/ChapterPage';
import { NotebookPage } from './pages/NotebookPage';
import { ArenaPage } from './pages/ArenaPage';
import { LabPage } from './pages/LabPage';
import { MentorPage } from './pages/MentorPage';
import { RevisionPage } from './pages/RevisionPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { AdminPage } from './pages/AdminPage';

function RouterView() {
  const { route } = useStore();

  if (route === 'landing') {
    return <LandingPage />;
  }

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'courses' && <CoursesPage />}
      {route === 'chapter' && <ChapterPage />}
      {route === 'notebook' && <NotebookPage />}
      {route === 'arena' && <ArenaPage />}
      {route === 'lab' && <LabPage />}
      {route === 'mentor' && <MentorPage />}
      {route === 'revision' && <RevisionPage />}
      {route === 'achievements' && <AchievementsPage />}
      {route === 'admin' && <AdminPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <RouterView />
    </StoreProvider>
  );
}
