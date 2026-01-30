'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';
import { Folder3D } from '@/components/Folder3D';
import { ContentPreview } from '@/components/ContentPreview';
import { useAppStore } from '@/lib/store';
import { FolderData, TIMING } from '@/lib/constants';

interface FolderGridProps {
  folders: FolderData[];
}

interface ClickOrigin {
  x: number;
  y: number;
}

export function FolderGrid({ folders }: FolderGridProps) {
  const { phase, openFolder, setOpenFolder, setActiveFolder } = useAppStore();
  const [clickOrigin, setClickOrigin] = useState<ClickOrigin | null>(null);
  const folderRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleFolderHover = (folderId: string, isHovered: boolean) => {
    setActiveFolder(isHovered ? folderId : null);
  };

  const handleFolderClick = (folder: FolderData, event: React.MouseEvent) => {
    if (openFolder === folder.id) {
      setOpenFolder(null);
      setClickOrigin(null);
    } else {
      // Get the folder element's center position
      const element = folderRefs.current.get(folder.id);
      if (element) {
        const rect = element.getBoundingClientRect();
        setClickOrigin({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      }
      setOpenFolder(folder.id);
    }
  };

  const handleClose = () => {
    setOpenFolder(null);
    // Small delay before clearing origin for exit animation
    setTimeout(() => setClickOrigin(null), 300);
  };

  const currentOpenFolder = folders.find((f) => f.id === openFolder);

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* 3x3 Folder Grid */}
      <div 
        className="grid grid-cols-3"
        style={{ gap: '1.5rem' }}
      >
        {folders.map((folder, index) => {
          const row = Math.floor(index / 3);
          const col = index % 3;
          const delay = (row + col) * 0.04;

          return (
            <motion.div
              key={folder.id}
              ref={(el) => {
                if (el) folderRefs.current.set(folder.id, el);
              }}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ 
                opacity: phase === 'ready' ? 1 : 0, 
                scale: phase === 'ready' ? 1 : 0.85 
              }}
              transition={{
                duration: TIMING.CROSS_DISSOLVE / 1000,
                delay: phase === 'ready' ? delay : 0,
                ease: 'easeOut',
              }}
              style={{ width: '160px', height: '160px' }}
            >
              <Folder3D
                folder={folder}
                onHover={(isHovered) => handleFolderHover(folder.id, isHovered)}
                onClick={(e) => handleFolderClick(folder, e)}
                isOpen={openFolder === folder.id}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Content Preview Overlay */}
      <AnimatePresence>
        {currentOpenFolder && (
          <ContentPreview 
            folder={currentOpenFolder} 
            onClose={handleClose}
            origin={clickOrigin}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
