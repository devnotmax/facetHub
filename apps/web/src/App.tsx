import { useCallback, useEffect, useState } from 'react';
import type { AuthUser } from '@facet/shared';
import type { DemoRole } from '@/lib/mock-data';
import { parseViewFromLocation, viewToUrl } from '@/lib/navigation';
import type { View } from '@/types/navigation';
import { LoginModal } from '@/components/auth/LoginModal';
import { Navbar } from '@/components/layout/Navbar';
import { DemoRoleToggle } from '@/components/layout/DemoRoleToggle';
import { Footer } from '@/components/layout/Footer';
import { ToastProvider, useToast } from '@/components/ui/ToastProvider';
import { AdminView } from '@/features/admin/AdminView';
import { HomeView } from '@/features/home/HomeView';
import { SubjectsView } from '@/features/subjects/SubjectsView';
import { SubjectView } from '@/features/subject/SubjectView';
import { PracticalView } from '@/features/practical/PracticalView';
import { getMe, logout } from '@/services/auth';

function AppShell() {
  const { showToast } = useToast();
  const [role, setRole] = useState<DemoRole>('visitor');
  const [view, setView] = useState<View>(() => parseViewFromLocation());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const openAuthModal = useCallback((mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setLoginOpen(true);
  }, []);

  const navigate = useCallback((nextView: View, replace = false) => {
    setView(nextView);
    const nextUrl = viewToUrl(nextView);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      if (replace) {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setView(parseViewFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    getMe()
      .then((sessionUser) => {
        if (active) setUser(sessionUser);
      })
      .catch(() => {
        // Si la API no responde al iniciar, seguimos en modo visitante
      })
      .finally(() => {
        if (active) setAuthResolved(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authResolved) return;
    if (view.name === 'admin' && user?.role !== 'admin') {
      navigate({ name: 'home' }, true);
      if (!user) {
        setLoginOpen(true);
      }
    }
  }, [authResolved, view.name, user, navigate]);

  const isDonor = Boolean(user?.isDonor || role === 'donor');

  const goHome = () => navigate({ name: 'home' });
  const openSubjects = (careerId?: string, query?: string) =>
    navigate({ name: 'subjects', careerId, query });
  const openSubject = (subjectId: string) => navigate({ name: 'subject', subjectId });
  const openAdmin = () => {
    if (user?.role === 'admin') {
      navigate({ name: 'admin' });
    } else if (!user) {
      setLoginOpen(true);
    }
  };

  const openPractical = (practicalId: string) => {
    if (view.name === 'subject') {
      navigate({ name: 'practical', practicalId, subjectId: view.subjectId });
    }
  };

  const goBackToSubject = () => {
    if (view.name === 'practical') {
      navigate({ name: 'subject', subjectId: view.subjectId });
    }
  };

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setUser(null);
      if (view.name === 'admin') {
        navigate({ name: 'home' }, true);
      }
    }
  }

  function handleLoginSuccess(loggedInUser: AuthUser) {
    setUser(loggedInUser);
    setLoginOpen(false);
    if (loggedInUser.role === 'admin') {
      showToast({
        title: `Bienvenido, ${loggedInUser.name}`,
        description: 'Panel de administración habilitado.',
        variant: 'success',
      });
      navigate({ name: 'admin' });
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Navbar
        activeView={view}
        user={user}
        onGoHome={goHome}
        onExploreSubjects={() => openSubjects()}
        onOpenAdmin={openAdmin}
        onSearch={(query) => {
          if (query.trim().length > 0) {
            openSubjects(undefined, query);
          }
        }}
        onLoginClick={() => openAuthModal('login')}
        onSignupClick={() => openAuthModal('signup')}
        onLogoutClick={handleLogout}
      />

      <main className="flex-1">
        {view.name === 'home' && (
          <HomeView
            onOpenSubject={openSubject}
            onExploreSubjects={(careerId) => openSubjects(careerId)}
            onSearch={(query) => openSubjects(undefined, query)}
            onContribute={() => {
              if (!user) {
                setLoginOpen(true);
              }
            }}
          />
        )}

        {view.name === 'subjects' && (
          <SubjectsView
            initialCareerId={view.careerId}
            initialQuery={view.query}
            onOpenSubject={openSubject}
            onBack={goHome}
          />
        )}

        {view.name === 'subject' && (
          <SubjectView
            subjectId={view.subjectId}
            isDonor={isDonor}
            isAuthenticated={Boolean(user)}
            onRequireLogin={() => setLoginOpen(true)}
            onBack={() => openSubjects()}
            onOpenPractical={openPractical}
          />
        )}

        {view.name === 'practical' && (
          <PracticalView practicalId={view.practicalId} role={role} onBack={goBackToSubject} />
        )}

        {view.name === 'admin' && user?.role === 'admin' && (
          <AdminView user={user} onBack={goHome} />
        )}
      </main>

      <Footer onGoHome={goHome} />
      <DemoRoleToggle role={role} onChangeRole={setRole} />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        mode={authModalMode}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}
