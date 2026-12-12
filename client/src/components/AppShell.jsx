import { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MobileBottomNav from './MobileBottomNav';

export default function AppShell({
  counts,
  activeTag,
  onSelectTag,
  selectedDate,
  onSelectDate,
  mobilePrimaryAction,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleClearFilters = () => {
    onSelectDate?.('');
    onSelectTag?.('all');
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 text-[#212529] dark:text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        counts={counts}
        activeTag={activeTag}
        onSelectTag={onSelectTag}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenSidebar={() => setSidebarOpen(true)} counts={counts} />
        <main className="flex-1 px-4 sm:px-8 lg:px-10 pb-28 lg:pb-24 pt-4 sm:pt-3 max-w-5xl w-full">
          {children}
        </main>
      </div>

      <MobileBottomNav
        counts={counts}
        activeTag={activeTag}
        selectedDate={selectedDate}
        onClearFilters={handleClearFilters}
        onOpenSidebar={() => setSidebarOpen(true)}
        primaryAction={mobilePrimaryAction}
      />
    </div>
  );
}
