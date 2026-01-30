'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { LoadingLogo } from '@/components/Logo';
import { FolderGrid } from '@/components/FolderGrid';
import { FolderData, TIMING } from '@/lib/constants';

interface MainLayoutProps {
  folders: FolderData[];
}

// Block logo - 3x3 grid of squares
function BlockLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} fill="currentColor">
      <rect x="0" y="0" width="12" height="12" rx="2" />
      <rect x="16" y="0" width="12" height="12" rx="2" />
      <rect x="32" y="0" width="12" height="12" rx="2" />
      <rect x="0" y="16" width="12" height="12" rx="2" />
      <rect x="16" y="16" width="12" height="12" rx="2" />
      <rect x="32" y="16" width="12" height="12" rx="2" />
      <rect x="0" y="32" width="12" height="12" rx="2" />
      <rect x="16" y="32" width="12" height="12" rx="2" />
      <rect x="32" y="32" width="12" height="12" rx="2" />
    </svg>
  );
}

export function MainLayout({ folders }: MainLayoutProps) {
  const { phase, expandedContent, setExpandedContent } = useAppStore();

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-black">
      {/* Loading animation - always mounted, fades out */}
      <LoadingLogo />

      {/* Main content - fades in when phase is ready */}
      <motion.div
        className="flex min-h-screen flex-col px-8 py-12 md:px-16 lg:px-24"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'ready' ? 1 : 0 }}
        transition={{ duration: TIMING.CROSS_DISSOLVE / 1000, ease: 'easeInOut' }}
      >
        {/* Header with Block logo and title */}
        <motion.header 
          className="mb-12 flex items-center gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: phase === 'ready' ? 1 : 0, y: phase === 'ready' ? 0 : -10 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <BlockLogo className="h-8 w-8 text-white" />
          <h1 className="font-mono text-xl font-medium tracking-wide text-white">
            Writer&apos;s Block
          </h1>
        </motion.header>

        {/* Folder Grid - centered */}
        <div className="flex flex-1 items-center justify-center">
          <FolderGrid folders={folders} />
        </div>
      </motion.div>

      {/* Expanded content overlay */}
      {expandedContent && (
        <motion.div
          className="fixed inset-0 z-[70] bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            onClick={() => setExpandedContent(null)}
            className="absolute left-6 top-6 z-10 flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <motion.div
            className="mx-auto h-full max-w-2xl overflow-auto px-6 py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <article>
              <h1 className="mb-4 text-3xl font-medium text-white">{expandedContent.title}</h1>
              {expandedContent.excerpt && (
                <p className="mb-8 text-lg text-neutral-400">{expandedContent.excerpt}</p>
              )}
              <div className="text-neutral-500">
                Loading content...
              </div>
            </article>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
