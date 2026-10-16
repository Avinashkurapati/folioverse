import React, { useState, useRef } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
  MoveHorizontal,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/portfolioStore';
import { PortfolioRenderer } from './PortfolioRenderer';

interface LivePreviewProps {
  isSidebarMinimized?: boolean;
  onToggleMinimizeSidebar?: () => void;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  isSidebarMinimized = false,
  onToggleMinimizeSidebar,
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
  const [key, setKey] = useState(0);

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
      {/* Top Preview Control Bar in Liquid Glass Surface with exact h-14 height */}
      <div
        className="h-14 px-4 border-b border-white/60 dark:border-white/10 flex items-center justify-between gap-3 text-xs transition-colors liquid-glass-surface shadow-xs flex-shrink-0"
      >
        {/* Left Side: Device Switcher & Undo/Redo */}
        <div className="flex items-center gap-2.5">
          {/* Spatial Device Switcher Capsule */}
          <div
            className="flex items-center gap-1 p-1 rounded-full liquid-glass-inset"
          >
            <button
              onClick={() => {
                setDeviceMode('desktop');
                setCustomWidth(null);
              }}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all font-semibold cursor-pointer ${
                deviceMode === 'desktop' && customWidth === null
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
              }`}
              title="Desktop (Full)"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              onClick={() => {
                setDeviceMode('laptop');
                setCustomWidth(null);
              }}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all font-semibold cursor-pointer ${
                deviceMode === 'laptop' && customWidth === null
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
              }`}
              title="Laptop (1024px)"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Laptop</span>
            </button>

            <button
              onClick={() => {
                setDeviceMode('tablet');
                setCustomWidth(null);
              }}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all font-semibold cursor-pointer ${
                deviceMode === 'tablet' && customWidth === null
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
              }`}
              title="Tablet (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablet</span>
            </button>

            <button
              onClick={() => {
                setDeviceMode('mobile');
                setCustomWidth(null);
              }}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all font-semibold cursor-pointer ${
                deviceMode === 'mobile' && customWidth === null
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 font-bold shadow-md border border-amber-300'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/20'
              }`}
              title="Mobile (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {/* Custom Width Badge if active */}
          {customWidth !== null && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-mono text-[11px] font-bold">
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
          <div className="flex items-center rounded-full liquid-glass-inset p-1">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className={`px-2.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 font-semibold ${
                canUndo
                  ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                  : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
              }`}
              title={canUndo ? 'Undo change (Ctrl+Z / ⌘Z)' : 'Nothing to undo'}
              aria-label="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Undo</span>
            </button>
            <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className={`px-2.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 font-semibold ${
                canRedo
                  ? 'text-slate-800 dark:text-slate-100 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white/40 active:scale-95'
                  : 'text-slate-400/40 dark:text-slate-600 cursor-not-allowed'
              }`}
              title={canRedo ? 'Redo change (Ctrl+Y / ⌘Shift+Z)' : 'Nothing to redo'}
              aria-label="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Redo</span>
            </button>
          </div>
        </div>

        {/* Local Sync Status Badge */}
        {localSync.hasHandle && (
          <div
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/80 dark:border-white/10 text-[11px] font-medium animate-in fade-in ${
              isDark
                ? 'text-emerald-400'
                : 'text-emerald-700'
            }`}
          >
            <FolderCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Synced to local folder: <strong className="font-bold">{localSync.folderName}</strong></span>
            {localSync.syncing && <span className="animate-spin">⟳</span>}
          </div>
        )}

        {/* Zoom & Viewport Controls & Canvas Expand */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full liquid-glass-inset p-1">
            <button
              onClick={() => setZoom((z) => Math.max(z - 10, 50))}
              className="p-1.5 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span
              className="px-1 text-[11px] font-mono font-bold w-10 text-center text-slate-800 dark:text-slate-100"
            >
              {zoom}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(z + 10, 150))}
              className="p-1.5 rounded-full text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setKey((k) => k + 1)}
            className="p-2 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
            title="Reload canvas"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Minimize / Show Customizer Sidebar Toggle */}
          {onToggleMinimizeSidebar && (
            <button
              type="button"
              onClick={onToggleMinimizeSidebar}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition cursor-pointer text-xs font-bold ${
                isSidebarMinimized
                  ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 border-amber-300 shadow-md font-extrabold hover:scale-105 active:scale-95'
                  : 'bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-amber-600 hover:bg-white'
              }`}
              title={isSidebarMinimized ? 'Show Editor Customizer (Ctrl+E)' : 'Minimize Customizer to Enlarge Website (Ctrl+E)'}
            >
              {isSidebarMinimized ? (
                <>
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                  <span className="inline">Show Sidebar</span>
                </>
              ) : (
                <>
                  <PanelLeftClose className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Minimize Sidebar</span>
                </>
              )}
            </button>
          )}

          {/* Fullscreen Preview Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-full liquid-glass-btn flex items-center justify-center cursor-pointer text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen preview'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Frame Container - perfectly aligned from top center */}
      <div className="flex-1 overflow-auto p-3 sm:p-5 lg:p-6 flex items-start justify-center liquid-glass-bg relative">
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
            <PortfolioRenderer portfolio={portfolio} isEditable={true} />
          </div>
        </div>
      </div>
    </div>
  );
};
