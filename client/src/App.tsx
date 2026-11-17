import React, { useState, useEffect, useRef } from 'react';
import { usePortfolioStore } from './store/portfolioStore';
import { useAuthStore } from './store/authStore';
import { FolioVerseSidebar, SidebarTab } from './components/dashboard/FolioVerseSidebar';
import { FolioVerseTopBar } from './components/dashboard/FolioVerseTopBar';
import { FolioVerseHome } from './components/dashboard/FolioVerseHome';
import { FolioVerseRightSidebar } from './components/dashboard/FolioVerseRightSidebar';
import { CommandPaletteModal } from './components/dashboard/CommandPaletteModal';
import { AnalyticsView } from './components/dashboard/AnalyticsView';
import { TemplatesView } from './components/dashboard/TemplatesView';
import { HostingView } from './components/dashboard/HostingView';
import { SettingsView } from './components/dashboard/SettingsView';
import { ResumeUploader } from './components/resume/ResumeUploader';
import { LivePreview } from './components/preview/LivePreview';
import { VisualEditor } from './components/editor/VisualEditor';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { ExportModal } from './components/deploy/ExportModal';
import { AuthModal } from './components/auth/AuthModal';
import { dismissGoogleOneTap } from './utils/googleAuth';
import { ThemeName } from './types';
import {
  Maximize2,
  Minimize2,
  ArrowLeft,
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
  GripVertical,
} from 'lucide-react';

export const App: React.FC = () => {
  const {
    portfolio,
    hasUploadedResume,
    setHasUploadedResume,
    appTheme,
    toggleAppTheme,
    updateTheme,
  } = usePortfolioStore();

  const { user, isAuthenticated, initAuth } = useAuthStore();

  const [activeTab, setActiveTab] = useState<SidebarTab>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [mobileEditorTab, setMobileEditorTab] = useState<'editor' | 'preview'>('preview');
  const prevTabRef = useRef<SidebarTab>(activeTab);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | undefined>(undefined);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  const requireAuth = (reason?: string) => {
    if (useAuthStore.getState().isAuthenticated) return;
    setAuthModalReason(reason);
    setShowAuthModal(true);
  };

  // Ensure Google One Tap prompt is dismissed and never shown when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      document.body.classList.add('user-authenticated');
      setShowAuthModal(false);
      dismissGoogleOneTap();
    } else {
      document.body.classList.remove('user-authenticated');
    }
  }, [isAuthenticated, user]);

  // Resizable & Minimizable Customizer Sidebar States (Fluid & Fully Responsive)
  const [editorSidebarWidth, setEditorSidebarWidth] = useState<number>(() => {
    const saved = localStorage.getItem('folioverse_editor_sidebar_width');
    const parsed = saved ? parseInt(saved, 10) : 500;
    return Math.max(380, Math.min(850, isNaN(parsed) ? 500 : Math.max(380, parsed)));
  });
  const [isEditorSidebarMinimized, setIsEditorSidebarMinimized] = useState<boolean>(false);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState<boolean>(false);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartWidthRef = useRef<number>(500);

  const activeSectionId = usePortfolioStore((s) => s.activeSectionId);
  useEffect(() => {
    if (activeSectionId) {
      if (isEditorSidebarMinimized) {
        setIsEditorSidebarMinimized(false);
        localStorage.setItem('folioverse_editor_sidebar_minimized', 'false');
      }
      setMobileEditorTab('editor');
    }
  }, [activeSectionId, isEditorSidebarMinimized]);

  const toggleEditorSidebar = () => {
    setIsEditorSidebarMinimized((prev) => {
      const next = !prev;
      localStorage.setItem('folioverse_editor_sidebar_minimized', String(next));
      return next;
    });
  };

  const handleStartSplitterDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingSplitter(true);
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = editorSidebarWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - dragStartXRef.current;
      const container = editorContainerRef.current;
      const maxAvailable = container ? Math.max(380, container.offsetWidth - 320) : 850;
      const newWidth = Math.max(380, Math.min(maxAvailable, dragStartWidthRef.current + delta));
      setEditorSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDraggingSplitter(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      setEditorSidebarWidth((currentWidth) => {
        localStorage.setItem('folioverse_editor_sidebar_width', currentWidth.toString());
        return currentWidth;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Dynamically clamp editor sidebar width when window resizes or global sidebar opens
  useEffect(() => {
    const handleClampEditorWidth = () => {
      setIsDesktop(window.innerWidth >= 1024);
      const container = editorContainerRef.current;
      if (!container) return;
      const maxAllowed = Math.max(380, container.offsetWidth - 320);
      setEditorSidebarWidth((prev) => {
        if (prev > maxAllowed) {
          localStorage.setItem('folioverse_editor_sidebar_width', maxAllowed.toString());
          return maxAllowed;
        }
        return prev;
      });
    };

    handleClampEditorWidth();
    window.addEventListener('resize', handleClampEditorWidth);
    return () => window.removeEventListener('resize', handleClampEditorWidth);
  }, [isSidebarOpen, activeTab]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Automatically close sidebar when entering editor, and reopen when returning
  useEffect(() => {
    if (activeTab === 'editor') {
      setIsSidebarOpen(false);
      usePortfolioStore.getState().setActiveEditorTab('sections');
    } else if (prevTabRef.current === 'editor') {
      setIsSidebarOpen(true);
    }
    prevTabRef.current = activeTab;
  }, [activeTab]);

  const isDark = appTheme === 'dark';
  const isAdmin = !!(isAuthenticated && user?.email?.toLowerCase() === 'avinashkurapati10@gmail.com');

  // Synchronize <html> root class & attributes with appTheme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [isDark]);

  // Global ⌘K / Ctrl+K, ⌘B / Ctrl+B, ⌘Z / Ctrl+Z (Undo), and ⌘Shift+Z / Ctrl+Y (Redo) keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (!isInput) {
          e.preventDefault();
          if (e.shiftKey) {
            usePortfolioStore.getState().redo();
          } else {
            usePortfolioStore.getState().undo();
          }
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        if (!isInput && activeTab === 'editor') {
          e.preventDefault();
          toggleEditorSidebar();
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (!isInput) {
          e.preventDefault();
          usePortfolioStore.getState().redo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);

  const handleOpenEditor = () => {
    if (!isAuthenticated) {
      requireAuth('Please sign in to access the live 3D editor and customize your portfolio.');
      return;
    }
    if (!hasUploadedResume) {
      setResumeNotice('Please upload your resume first to open and customize your live 3D portfolio.');
      setActiveTab('ai-builder');
      return;
    }
    setIsEditorSidebarMinimized(false);
    localStorage.setItem('folioverse_editor_sidebar_minimized', 'false');
    usePortfolioStore.getState().setActiveEditorTab('sections');
    setActiveTab('editor');
  };

  const handleSelectTemplate = (theme: ThemeName) => {
    if (!isAuthenticated) {
      requireAuth('Please sign in to access the live 3D editor and customize your portfolio.');
      return;
    }
    updateTheme(theme);
    if (!hasUploadedResume) {
      setResumeNotice('Please upload your resume first to open and customize your live 3D portfolio.');
      setActiveTab('ai-builder');
      return;
    }
    setIsEditorSidebarMinimized(false);
    localStorage.setItem('folioverse_editor_sidebar_minimized', 'false');
    usePortfolioStore.getState().setActiveEditorTab('sections');
    setActiveTab('editor');
  };

  // Guard Live Editor: must be authenticated and must have uploaded resume
  useEffect(() => {
    if (activeTab === 'editor') {
      if (!isAuthenticated) {
        requireAuth('Please sign in to access the live 3D editor and customize your portfolio.');
        setActiveTab('home');
      } else if (!hasUploadedResume) {
        setResumeNotice('Please upload your resume first to open and customize your live 3D portfolio.');
        setActiveTab('ai-builder');
      }
    }
  }, [activeTab, isAuthenticated, hasUploadedResume]);

  // Synchronize authenticated user credentials to portfolio if portfolio is currently empty
  useEffect(() => {
    if (user && isAuthenticated) {
      usePortfolioStore.getState().updatePortfolio((p) => {
        const needsName = !p.fullName && user.name;
        const needsEmail = !p.contactEmail && user.email;
        const needsAvatar = !p.avatarUrl && user.avatarUrl;
        if (needsName || needsEmail || needsAvatar) {
          return {
            ...p,
            fullName: p.fullName || user.name || '',
            contactEmail: p.contactEmail || user.email || '',
            avatarUrl: p.avatarUrl || user.avatarUrl || '',
            title: p.title || (user.name ? `${user.name} — 3D Portfolio` : ''),
          };
        }
        return p;
      });
    }
  }, [user, isAuthenticated]);

  const userName = user?.name || (isAuthenticated && portfolio?.fullName ? portfolio.fullName.split(' ')[0] : '');
  const avatarUrl = user?.avatarUrl || portfolio?.avatarUrl || '';

  return (
    <div
      className={`flex h-[100dvh] min-h-[100dvh] w-full max-w-[100vw] overflow-hidden font-sans foliov-bg p-1 sm:p-2.5 lg:p-4 gap-1 sm:gap-2.5 lg:gap-4 selection:bg-amber-500 selection:text-white transition-colors duration-300 ${
        isDark ? 'dark text-slate-100' : 'text-slate-800'
      }`}
    >
      {/* ==================================================================== */}
      {/* 1. LEFT SIDEBAR (Dynamic Admin Section for avinashkurapati10@gmail.com) */}
      {/* ==================================================================== */}
      <FolioVerseSidebar
        isOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'editor') {
            handleOpenEditor();
            return;
          }
          setActiveTab(tab);
        }}
        onGetStarted={() => {
          if (!isAuthenticated) {
            requireAuth('Please sign in to upload your resume and generate your 3D portfolio.');
            return;
          }
          setActiveTab('ai-builder');
        }}
        onRequireAuth={requireAuth}
        hasUploadedResume={hasUploadedResume}
        onRequireResume={(msg) => {
          setResumeNotice(msg || 'Please upload your resume first to open and customize your live 3D portfolio.');
          setActiveTab('ai-builder');
        }}
      />

      {/* Mobile Backdrop Overlay for Sidebar Drawer on screens < lg */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* ==================================================================== */}
      {/* 2. MAIN APPLICATION CONTENT AREA                                     */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* TOP BAR */}
        <FolioVerseTopBar
          isDark={isDark}
          onToggleTheme={toggleAppTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenProfile={() => setActiveTab('settings')}
          onNavigate={(tab) => {
            if (tab === 'editor') {
              handleOpenEditor();
              return;
            }
            setActiveTab(tab);
          }}
          userName={userName}
          avatarUrl={avatarUrl}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenAuth={requireAuth}
        />

        {/* BODY WORKSPACES */}
        <main className="flex-1 flex overflow-hidden relative min-h-0">
          {/* TAB 1: HOME DASHBOARD */}
          {activeTab === 'home' && (
            <div className="flex-1 flex overflow-hidden gap-2.5 sm:gap-3 lg:gap-4 min-h-0">
              {/* Center Content */}
              <FolioVerseHome
                portfolio={portfolio}
                onOpenUpload={() => {
                  if (!isAuthenticated) {
                    requireAuth('Please sign in to upload your resume and generate your 3D portfolio.');
                    return;
                  }
                  setActiveTab('ai-builder');
                }}
                onOpenEditor={handleOpenEditor}
                onOpenTemplates={() => setActiveTab('templates')}
                onOpenWebsites={() => setActiveTab('portfolios')}
                onOpenPublish={() => setShowExportModal(true)}
                onSelectTemplate={handleSelectTemplate}
                userName={userName}
                onRequireAuth={requireAuth}
                hasUploadedResume={hasUploadedResume}
                onRequireResume={(msg) => {
                  setResumeNotice(msg || 'Please upload your resume first to open and customize your live 3D portfolio.');
                  setActiveTab('ai-builder');
                }}
              />

              {/* Right Sidebar: Portfolio Progress (82%), Quick Actions, Premium Banner (Visible on xl+ screens) */}
              <div className="hidden xl:flex flex-shrink-0">
                <FolioVerseRightSidebar
                  onUploadResume={() => {
                    if (!isAuthenticated) {
                      requireAuth('Please sign in to upload your resume and generate your 3D portfolio.');
                      return;
                    }
                    setActiveTab('ai-builder');
                  }}
                  onBrowseTemplates={() => setActiveTab('templates')}
                  onAIBuilder={() => {
                    if (!isAuthenticated) {
                      requireAuth('Please sign in to upload your resume and generate your 3D portfolio.');
                      return;
                    }
                    setActiveTab('ai-builder');
                  }}
                  onCustomDomain={() => setActiveTab('hosting')}
                  onPublishWebsite={() => setShowExportModal(true)}
                  onRequireAuth={requireAuth}
                />
              </div>
            </div>
          )}

          {/* TAB 2: MY PORTFOLIOS */}
          {activeTab === 'portfolios' && (
            <UserDashboard
              onOpenEditor={handleOpenEditor}
              onRequireAuth={requireAuth}
              hasUploadedResume={hasUploadedResume}
              onRequireResume={(msg) => {
                setResumeNotice(msg || 'Please upload your resume first to open and customize your live 3D portfolio.');
                setActiveTab('ai-builder');
              }}
            />
          )}

          {/* TAB 3: TEMPLATES GALLERY */}
          {activeTab === 'templates' && (
            <TemplatesView
              onOpenEditor={handleOpenEditor}
              onRequireAuth={requireAuth}
            />
          )}

          {/* TAB 4: AI BUILDER / RESUME UPLOADER */}
          {activeTab === 'ai-builder' && (
            <div className="flex-1 overflow-y-auto px-4 py-2 sm:px-6 sm:py-4 lg:px-8 no-scrollbar scrollbar-none">
              <ResumeUploader
                onComplete={() => {
                  setResumeNotice(null);
                  usePortfolioStore.getState().setActiveEditorTab('sections');
                  setActiveTab('editor');
                }}
                onRequireAuth={requireAuth}
                noticeMessage={resumeNotice}
                onClearNotice={() => setResumeNotice(null)}
              />
            </div>
          )}

          {/* TAB 5: 3D VISUAL EDITOR & LIVE PREVIEW */}
          {activeTab === 'editor' && isAuthenticated && hasUploadedResume && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0 w-full">
              {/* Mobile / Tablet View Switcher Tab (hidden on lg+ screens) */}
              <div className="lg:hidden flex items-center justify-center p-1 sm:p-1.5 mb-1.5 sm:mb-2 rounded-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-xs flex-shrink-0">
                <div className="flex items-center gap-1 p-0.5 sm:p-1 rounded-full liquid-glass-inset w-full max-w-sm justify-center">
                  <button
                    type="button"
                    onClick={() => setMobileEditorTab('preview')}
                    className={`flex-1 py-1 sm:py-1.5 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
                      mobileEditorTab === 'preview'
                        ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-black shadow-md border border-amber-300'
                        : 'text-slate-600 dark:text-slate-400 hover:text-amber-500'
                    }`}
                  >
                    👁️ 3D Website
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileEditorTab('editor')}
                    className={`flex-1 py-1 sm:py-1.5 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
                      mobileEditorTab === 'editor'
                        ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-black shadow-md border border-amber-300'
                        : 'text-slate-600 dark:text-slate-400 hover:text-amber-500'
                    }`}
                  >
                    ✏️ Customizer Controls
                  </button>
                </div>
              </div>

              {/* Editor + Live Preview Container */}
              <div
                ref={editorContainerRef}
                className="flex-1 flex overflow-hidden rounded-2xl sm:rounded-3xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-[0_16px_36px_-10px_rgba(120,90,50,0.08)] relative min-h-0 w-full"
              >
                {/* Left Column: Visual Customizer */}
                <div
                  style={
                    isDesktop
                      ? {
                          width: isEditorSidebarMinimized ? 0 : `${editorSidebarWidth}px`,
                        }
                      : {
                          width: '100%',
                        }
                  }
                  className={`flex-shrink-0 h-full overflow-hidden border-r border-white/60 dark:border-white/10 ${
                    mobileEditorTab === 'editor' ? 'w-full block lg:block' : 'hidden lg:block'
                  } ${
                    isEditorSidebarMinimized && isDesktop ? 'lg:hidden' : ''
                  } ${
                    isDraggingSplitter ? '' : 'transition-[width] duration-200 ease-out'
                  }`}
                >
                  <VisualEditor onMinimize={toggleEditorSidebar} />
                </div>

                {/* Interactive Draggable Splitter Divider (Desktop only) */}
                {!isEditorSidebarMinimized && (
                  <div
                    onMouseDown={handleStartSplitterDrag}
                    onDoubleClick={toggleEditorSidebar}
                    className={`hidden lg:flex w-3.5 -mx-1.5 relative z-20 items-center justify-center cursor-col-resize group select-none transition-colors ${
                      isDraggingSplitter ? 'bg-amber-500/20' : 'hover:bg-amber-500/10'
                    }`}
                    title="Drag to resize customizer sidebar • Double-click to collapse"
                  >
                    <div
                      className={`w-[2px] h-full transition-colors ${
                        isDraggingSplitter
                          ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]'
                          : 'bg-white/60 dark:bg-white/10 group-hover:bg-amber-500/70'
                      }`}
                    />
                    <div
                      className={`absolute top-1/2 -translate-y-1/2 w-4 h-11 rounded-full border flex items-center justify-center transition-all ${
                        isDraggingSplitter
                          ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.5)] scale-110'
                          : 'bg-white/90 dark:bg-slate-800/90 border-slate-300/60 dark:border-slate-700/60 text-slate-400 group-hover:text-amber-500 group-hover:border-amber-400/60 shadow-sm'
                      }`}
                    >
                      <GripVertical className="w-3 h-3" />
                    </div>
                  </div>
                )}

                {/* Right Column: Live 3D Responsive Preview */}
                <div
                  className={`flex-1 h-full overflow-hidden min-w-0 ${
                    mobileEditorTab === 'preview' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <LivePreview
                    isSidebarMinimized={isEditorSidebarMinimized}
                    onToggleMinimizeSidebar={toggleEditorSidebar}
                    optionsDrawerContent={<VisualEditor onMinimize={toggleEditorSidebar} />}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: ANALYTICS */}
          {activeTab === 'analytics' && (
            <AnalyticsView
              onNavigate={(tab) => {
                if (tab === 'editor') handleOpenEditor();
                else setActiveTab(tab);
              }}
              onRequireAuth={requireAuth}
            />
          )}

          {/* TAB 7: DOMAIN & HOSTING */}
          {activeTab === 'hosting' && (
            <HostingView onOpenExportModal={() => setShowExportModal(true)} />
          )}

          {/* TAB 8: SETTINGS (7 Detailed Sections) */}
          {activeTab === 'settings' && (
            <SettingsView
              onOpenExportModal={() => setShowExportModal(true)}
              onOpenEditor={handleOpenEditor}
            />
          )}

          {/* TAB 9: ADMIN CONSOLE (Restricted strictly to avinashkurapati10@gmail.com) */}
          {activeTab === 'admin' && (
            isAdmin ? (
              <AdminDashboard onLogout={() => setActiveTab('home')} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center foliov-bg">
                <div className="p-8 rounded-3xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-rose-200 dark:border-rose-900/40 max-w-md space-y-4 shadow-xl">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Access Restricted</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    You do not have permission to view this section. Please sign in with an authorized account.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <button
                      onClick={() => requireAuth('Please sign in to access this area.')}
                      className="px-5 py-2 rounded-full bg-[#1c1f24] hover:bg-black text-white text-xs font-bold transition cursor-pointer shadow-md"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => setActiveTab('home')}
                      className="px-5 py-2 rounded-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                    >
                      Return to Dashboard
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* 3. MODALS                                                             */}
      {/* ==================================================================== */}
      <CommandPaletteModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(tab) => {
          if (tab === 'editor') {
            handleOpenEditor();
            return;
          }
          setActiveTab(tab);
        }}
        onSelectTheme={handleSelectTemplate}
        onToggleTheme={toggleAppTheme}
        onRequireAuth={requireAuth}
        hasUploadedResume={hasUploadedResume}
        onRequireResume={(msg) => {
          setResumeNotice(msg || 'Please upload your resume first to open and customize your live 3D portfolio.');
          setActiveTab('ai-builder');
        }}
      />

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          setAuthModalReason(undefined);
        }}
        message={authModalReason}
        onSuccess={() => {
          const currentUser = useAuthStore.getState().user;
          if (currentUser) {
            usePortfolioStore.getState().updatePortfolio((p) => ({
              ...p,
              fullName: p.fullName || currentUser.name || '',
              contactEmail: p.contactEmail || currentUser.email || '',
              avatarUrl: p.avatarUrl || currentUser.avatarUrl || '',
              title: p.title || (currentUser.name ? `${currentUser.name} — 3D Portfolio` : ''),
            }));
          }
          // By analyzing credentials and user intention, open the appropriate screen:
          if (authModalReason?.toLowerCase().includes('editor') || authModalReason?.toLowerCase().includes('live')) {
            const currentHasResume = usePortfolioStore.getState().hasUploadedResume;
            if (!currentHasResume) {
              setResumeNotice('Please upload your resume first to open and customize your live 3D portfolio.');
              setActiveTab('ai-builder');
            } else {
              usePortfolioStore.getState().setActiveEditorTab('sections');
              setActiveTab('editor');
            }
          } else if (authModalReason?.includes('upload') || authModalReason?.includes('resume')) {
            setActiveTab('ai-builder');
          } else if (authModalReason?.includes('template') || authModalReason?.includes('choose')) {
            setActiveTab('templates');
          } else if (currentUser?.email?.toLowerCase() === 'avinashkurapati10@gmail.com') {
            setActiveTab('admin');
          } else {
            setActiveTab('home');
          }
        }}
      />
    </div>
  );
};

export default App;
