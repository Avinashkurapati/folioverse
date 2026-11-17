import React, { useState, useRef, useEffect } from 'react';
import {
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  FolderCheck,
  Undo2,
  Redo2,
  PanelLeftOpen,
  MoveHorizontal,
  Sliders,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { PortfolioRenderer } from './PortfolioRenderer';

interface LivePreviewProps {
  isSidebarMinimized?: boolean;
  onToggleMinimizeSidebar?: () => void;
  optionsDrawerContent?: React.ReactNode;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  isSidebarMinimized = false,
  onToggleMinimizeSidebar,
  optionsDrawerContent,
}) => {
  const {
    portfolio,
    deviceMode,
    setDeviceMode,
    localSync,
    appTheme,
    undo,
    redo,
    history,
    future,
  } = usePortfolioStore();
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFullscreenDrawer, setShowFullscreenDrawer] = useState(false);
  const activeSectionId = usePortfolioStore((s) => s.activeSectionId);
  const [key, setKey] = useState(0);

  // Responsive Container Width Observation for seamless adaptivity
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerWidth, setHeaderWidth] = useState<number>(800);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el) setHeaderWidth(el.offsetWidth);
    };

    updateWidth();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setHeaderWidth(entry.contentRect.width);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isUltraNarrow = headerWidth < 580;
  const isCompact = headerWidth < 1080;
  const isSuperCompact = headerWidth < 740;

  // When activeSectionId changes (e.g. user clicked "Edit [Section]" in the preview), auto-open options drawer if in fullscreen
  useEffect(() => {
    if (activeSectionId && isFullscreen) {
      setShowFullscreenDrawer(true);
    }
  }, [activeSectionId, isFullscreen]);

  // Handle Escape key to exit fullscreen or close drawer, and Ctrl/Cmd+E to toggle options
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showFullscreenDrawer) {
          setShowFullscreenDrawer(false);
        } else if (isFullscreen) {
          setIsFullscreen(false);
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (isFullscreen) {
          setShowFullscreenDrawer((prev) => !prev);
        } else if (onToggleMinimizeSidebar) {
          onToggleMinimizeSidebar();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, showFullscreenDrawer, onToggleMinimizeSidebar]);

  // Custom frame width state (via interactive dragging or presets)
  const [customWidth, setCustomWidth] = useState<number | null>(null);
  const [isResizingFrame, setIsResizingFrame] = useState<'left' | 'right' | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number>(0);
  const dragStartWidth = useRef<number>(1024);

  const canUndo = history.length > 0;
  const canRedo = future.length > 0;

  const isDark = appTheme === 'dark';

  if (!portfolio) {
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center p-12 transition-colors ${
          isDark ? 'text-slate-400 bg-slate-950/40' : 'text-slate-500 bg-slate-50'
        }`}
      >
        <p className={`text-base font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          No portfolio loaded
        </p>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          Upload a resume or select a template to preview your 3D website
        </p>
      </div>
    );
  }

  const getFrameWidth = () => {
    if (customWidth !== null) {
      return `${customWidth}px`;
    }
    switch (deviceMode) {
      case 'mobile':
        return '375px';
      case 'tablet':
        return '768px';
      case 'laptop':
        return '1024px';
      case 'desktop':
      default:
        return '100%';
    }
  };

  const handleStartFrameResize = (e: React.MouseEvent, side: 'left' | 'right') => {
    e.preventDefault();
    setIsResizingFrame(side);
    dragStartX.current = e.clientX;
    const currentW = frameRef.current ? frameRef.current.offsetWidth : 1024;
    dragStartWidth.current = currentW;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const rawDelta = moveEvent.clientX - dragStartX.current;
      const delta = side === 'right' ? rawDelta * 2 : -rawDelta * 2;
      const newWidth = Math.max(340, Math.min(window.innerWidth - 60, dragStartWidth.current + delta));
      setCustomWidth(Math.round(newWidth));
    };

    const handleMouseUp = () => {
      setIsResizingFrame(null);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      className={`flex flex-col h-full overflow-hidden transition-colors ${
        isFullscreen
          ? isDark
            ? 'fixed inset-0 z-50 bg-[#090d15] text-slate-100'
            : 'fixed inset-0 z-50 bg-[#dbe2ea] text-slate-800'
          : 'liquid-glass-bg'
      }`}
    >
      {/* Top Preview Control Bar in Liquid Glass Surface - 100% Fluidly Responsive */}
      {isUltraNarrow ? (
        /* ULTRA-NARROW ADAPTIVE DUAL-ROW TOOLBAR (When both sidebar and editing options are maximized) */
        <div
          ref={headerRef}
          className="border-b border-white/60 dark:border-white/10 flex flex-col gap-1.5 p-2 text-xs transition-colors liquid-glass-surface shadow-xs flex-shrink-0"
        >
          {/* Row 1: Device Switcher, Custom Width, and Undo/Redo */}
          <div className="flex items-center justify-between w-full gap-2">
            {/* Device Switcher Pill */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-full liquid-glass-inset shrink-0">
              <button
                onClick={() => {
                  setDeviceMode('desktop');
                  setCustomWidth(null);
                }}
                className={`p-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  deviceMode === 'desktop' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Desktop (Full)"
                aria-label="Desktop"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setDeviceMode('laptop');
                  setCustomWidth(null);
                }}
                className={`p-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  deviceMode === 'laptop' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Laptop (1024px)"
                aria-label="Laptop"
              >
                <Laptop className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setDeviceMode('tablet');
                  setCustomWidth(null);
                }}
                className={`p-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  deviceMode === 'tablet' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Tablet (768px)"
                aria-label="Tablet"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setDeviceMode('mobile');
                  setCustomWidth(null);
                }}
                className={`p-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  deviceMode === 'mobile' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Mobile (375px)"
                aria-label="Mobile"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Custom Width Badge if active */}
            {customWidth !== null && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold shrink-0">
                <span>{customWidth}px</span>
                <button
                  onClick={() => setCustomWidth(null)}
                  className="hover:text-amber-700 dark:hover:text-amber-300 cursor-pointer ml-0.5"
                  title="Reset to device preset width"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Undo / Redo Actions Capsule */}
            <div className="flex items-center rounded-full liquid-glass-inset p-0.5 shrink-0">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                className={`p-1.5 rounded-full transition cursor-pointer flex items-center justify-center ${
                  canUndo
                    ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                    : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                }`}
                title={canUndo ? 'Undo change (Ctrl+Z)' : 'Nothing to undo'}
                aria-label="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                className={`p-1.5 rounded-full transition cursor-pointer flex items-center justify-center ${
                  canRedo
                    ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                    : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                }`}
                title={canRedo ? 'Redo change (Ctrl+Y)' : 'Nothing to redo'}
                aria-label="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2: Zoom Controls, Reload, Options Toggle, and Maximize */}
          <div className="flex items-center justify-between w-full gap-2">
            {/* Zoom & Reload Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center rounded-full liquid-glass-inset p-0.5">
                <button
                  onClick={() => setZoom((z) => Math.max(z - 10, 50))}
                  className="p-1 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
                  title="Zoom out"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
                <span className="px-1 text-[10px] font-mono font-bold w-7 text-center text-slate-800 dark:text-slate-100">
                  {zoom}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(z + 10, 150))}
                  className="p-1 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
                  title="Zoom in"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
              </div>

              <button
                onClick={() => setKey((k) => k + 1)}
                className="p-1.5 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
                title="Reload canvas"
                aria-label="Reload canvas"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Options Customizer Toggle & Fullscreen Toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (isFullscreen) {
                    setShowFullscreenDrawer((prev) => !prev);
                  } else if (onToggleMinimizeSidebar) {
                    onToggleMinimizeSidebar();
                  }
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full border transition cursor-pointer text-[11px] font-bold ${
                  (isFullscreen ? showFullscreenDrawer : !isSidebarMinimized)
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 border-amber-300 shadow-md font-extrabold active:scale-95'
                    : 'bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-amber-600 hover:bg-white'
                }`}
                title={
                  isFullscreen
                    ? showFullscreenDrawer
                      ? 'Hide Options Drawer (Ctrl+E)'
                      : 'Open Options Drawer (Ctrl+E)'
                    : isSidebarMinimized
                    ? 'Show Editor Options (Ctrl+E)'
                    : 'Hide Editor Options (Ctrl+E)'
                }
              >
                <Sliders className="w-3.5 h-3.5 text-amber-500" />
                <span>Options</span>
              </button>

              <button
                onClick={() => {
                  setIsFullscreen(!isFullscreen);
                  if (isFullscreen) setShowFullscreenDrawer(false);
                }}
                className="w-8 h-8 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 shrink-0 aspect-square"
                title={isFullscreen ? 'Exit maximized view (Esc)' : 'Maximize preview (Esc to exit)'}
                aria-label="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-500" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STANDARD / COMPACT SINGLE-ROW TOOLBAR (Container width >= 580px) */
        <div
          ref={headerRef}
          className="min-h-14 py-2 px-2 sm:px-3.5 border-b border-white/60 dark:border-white/10 flex items-center justify-between gap-1.5 sm:gap-2 text-xs transition-colors liquid-glass-surface shadow-xs flex-shrink-0 w-full overflow-x-auto no-scrollbar"
        >
          {/* Left Side: Device Switcher & Undo/Redo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Spatial Device Switcher Capsule */}
            <div className="flex items-center gap-1 p-1 rounded-full liquid-glass-inset shrink-0">
              <button
                onClick={() => {
                  setDeviceMode('desktop');
                  setCustomWidth(null);
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all font-semibold cursor-pointer whitespace-nowrap ${
                  deviceMode === 'desktop' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Desktop (Full)"
              >
                <Monitor className="w-3.5 h-3.5 shrink-0" />
                {!isCompact && <span className="whitespace-nowrap">Desktop</span>}
              </button>

              <button
                onClick={() => {
                  setDeviceMode('laptop');
                  setCustomWidth(null);
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all font-semibold cursor-pointer whitespace-nowrap ${
                  deviceMode === 'laptop' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Laptop (1024px)"
              >
                <Laptop className="w-3.5 h-3.5 shrink-0" />
                {!isCompact && <span className="whitespace-nowrap">Laptop</span>}
              </button>

              <button
                onClick={() => {
                  setDeviceMode('tablet');
                  setCustomWidth(null);
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all font-semibold cursor-pointer whitespace-nowrap ${
                  deviceMode === 'tablet' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Tablet (768px)"
              >
                <Tablet className="w-3.5 h-3.5 shrink-0" />
                {!isCompact && <span className="whitespace-nowrap">Tablet</span>}
              </button>

              <button
                onClick={() => {
                  setDeviceMode('mobile');
                  setCustomWidth(null);
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all font-semibold cursor-pointer whitespace-nowrap ${
                  deviceMode === 'mobile' && customWidth === null
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
                }`}
                title="Mobile (375px)"
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                {!isCompact && <span className="whitespace-nowrap">Mobile</span>}
              </button>
            </div>

            {/* Custom Width Badge if active */}
            {customWidth !== null && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-mono text-[11px] font-bold shrink-0">
                <span>{customWidth}px</span>
                <button
                  onClick={() => setCustomWidth(null)}
                  className="hover:text-amber-700 dark:hover:text-amber-300 font-sans cursor-pointer text-xs ml-0.5"
                  title="Reset to device preset width"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Undo / Redo Actions Capsule */}
            <div className="flex items-center rounded-full liquid-glass-inset p-1 shrink-0">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                className={`px-2 sm:px-2.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 font-semibold ${
                  canUndo
                    ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                    : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                }`}
                title={canUndo ? 'Undo change (Ctrl+Z / ⌘Z)' : 'Nothing to undo'}
                aria-label="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
                {!isCompact && <span>Undo</span>}
              </button>
              <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                className={`px-2 sm:px-2.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 font-semibold ${
                  canRedo
                    ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                    : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
                }`}
                title={canRedo ? 'Redo change (Ctrl+Y / ⌘Shift+Z)' : 'Nothing to redo'}
                aria-label="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
                {!isCompact && <span>Redo</span>}
              </button>
            </div>
          </div>

          {/* Local Sync Status Badge */}
          {localSync.hasHandle && !isCompact && (
            <div
              className={`hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 text-[11px] font-medium animate-in fade-in shrink-0 ${
                isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              <FolderCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Synced: <strong className="font-bold">{localSync.folderName}</strong></span>
              {localSync.syncing && <span className="animate-spin">⟳</span>}
            </div>
          )}

          {/* Zoom & Viewport Controls & Canvas Expand */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center rounded-full liquid-glass-inset p-1">
              <button
                onClick={() => setZoom((z) => Math.max(z - 10, 50))}
                className="p-1 sm:p-1.5 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 text-[10px] sm:text-[11px] font-mono font-bold w-8 sm:w-10 text-center text-slate-800 dark:text-slate-100">
                {zoom}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(z + 10, 150))}
                className="p-1 sm:p-1.5 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setKey((k) => k + 1)}
              className="p-1.5 sm:p-2 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
              title="Reload canvas"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {/* Options / Customizer Toggle Button */}
            <button
              type="button"
              onClick={() => {
                if (isFullscreen) {
                  setShowFullscreenDrawer((prev) => !prev);
                } else if (onToggleMinimizeSidebar) {
                  onToggleMinimizeSidebar();
                }
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border transition cursor-pointer text-xs font-bold shrink-0 ${
                (isFullscreen ? showFullscreenDrawer : !isSidebarMinimized)
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 border-amber-300 shadow-md font-extrabold hover:scale-105 active:scale-95'
                  : 'bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-amber-600 hover:bg-white'
              }`}
              title={
                isFullscreen
                  ? showFullscreenDrawer
                    ? 'Hide Options Drawer (Ctrl+E)'
                    : 'Open Options Drawer (Ctrl+E)'
                  : isSidebarMinimized
                  ? 'Show Editor Options (Ctrl+E)'
                  : 'Hide Editor Options (Ctrl+E)'
              }
            >
              <Sliders className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {isFullscreen
                  ? showFullscreenDrawer
                    ? 'Hide Options'
                    : 'Options'
                  : isSidebarMinimized
                  ? isSuperCompact
                    ? 'Options'
                    : 'Show Options'
                  : isSuperCompact
                  ? 'Options'
                  : 'Hide Options'}
              </span>
            </button>

            {/* Fullscreen Preview Toggle */}
            <button
              onClick={() => {
                setIsFullscreen(!isFullscreen);
                if (isFullscreen) setShowFullscreenDrawer(false);
              }}
              className="w-8 sm:w-9 h-8 sm:h-9 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 shrink-0 aspect-square"
              title={isFullscreen ? 'Exit maximized view (Esc)' : 'Maximize preview (Esc to exit)'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-500" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Frame Container - perfectly aligned from top center */}
      <div
        className={`flex-1 overflow-auto ${
          isUltraNarrow ? 'p-1.5 sm:p-2' : 'p-2 sm:p-4 lg:p-6'
        } flex items-start justify-center liquid-glass-bg relative`}
      >

        {/* Live Frame Width Indicator during drag */}
        {isResizingFrame && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-slate-900/90 text-amber-300 font-mono text-xs font-bold shadow-xl border border-amber-500/40 pointer-events-none z-40 flex items-center gap-2 backdrop-blur-md animate-in fade-in">
            <MoveHorizontal className="w-4 h-4 text-amber-400" />
            <span>Website Width: {customWidth || frameRef.current?.offsetWidth}px</span>
          </div>
        )}

        <div
          ref={frameRef}
          className={`relative h-full rounded-3xl liquid-glass-card overflow-hidden flex flex-col shadow-2xl ${
            isResizingFrame ? '' : 'transition-all duration-300'
          }`}
          style={{
            width: getFrameWidth(),
            maxWidth: '100%',
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
          }}
        >
          {/* Left Frame Draggable Resize Handle */}
          <div
            onMouseDown={(e) => handleStartFrameResize(e, 'left')}
            className="absolute left-0 top-0 bottom-0 w-3.5 -translate-x-1/2 cursor-ew-resize flex items-center justify-center group z-30 select-none hover:w-5 transition-all"
            title="Drag to resize or enlarge website width"
          >
            <div className="w-1.5 h-14 rounded-full bg-slate-400/30 dark:bg-slate-600/50 group-hover:bg-amber-500 group-hover:h-20 group-hover:w-2 group-hover:shadow-[0_0_14px_rgba(245,158,11,0.8)] transition-all flex items-center justify-center">
              <MoveHorizontal className="w-2.5 h-2.5 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Right Frame Draggable Resize Handle */}
          <div
            onMouseDown={(e) => handleStartFrameResize(e, 'right')}
            className="absolute right-0 top-0 bottom-0 w-3.5 translate-x-1/2 cursor-ew-resize flex items-center justify-center group z-30 select-none hover:w-5 transition-all"
            title="Drag to resize or enlarge website width"
          >
            <div className="w-1.5 h-14 rounded-full bg-slate-400/30 dark:bg-slate-600/50 group-hover:bg-amber-500 group-hover:h-20 group-hover:w-2 group-hover:shadow-[0_0_14px_rgba(245,158,11,0.8)] transition-all flex items-center justify-center">
              <MoveHorizontal className="w-2.5 h-2.5 text-slate-950 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Simulated Mobile/Tablet Device Notch */}
          {(deviceMode === 'mobile' || deviceMode === 'tablet') && (
            <div className="liquid-glass-surface py-2 px-4 flex items-center justify-between border-b border-white/50 dark:border-white/10 select-none">
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">9:41</span>
              <div className="w-16 h-3.5 bg-slate-400/30 dark:bg-slate-900 rounded-full" />
              <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <span>5G</span>
                <span>100%</span>
              </div>
            </div>
          )}

          <div key={key} className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth smooth-scroll-viewport">
            <PortfolioRenderer portfolio={portfolio} isEditable={true} forcedDeviceMode={deviceMode} />
          </div>
        </div>
      </div>

      {/* Slide-over Options Drawer (active when maximized/fullscreen) */}
      {isFullscreen && showFullscreenDrawer && optionsDrawerContent && (
        <div className="fixed inset-0 z-50 flex pointer-events-none animate-in fade-in duration-200">
          {/* Dimmed backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs pointer-events-auto"
            onClick={() => setShowFullscreenDrawer(false)}
          />
          {/* Glass Drawer Panel */}
          <div className="relative w-full max-w-lg h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-2xl border-r border-white/40 dark:border-white/10 pointer-events-auto flex flex-col z-10 animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/20 dark:border-white/10 bg-slate-50/50 dark:bg-slate-950/50 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-500" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">Editor Options</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold font-mono">
                  Live
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowFullscreenDrawer(false)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                title="Close options drawer (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {optionsDrawerContent}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
