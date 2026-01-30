'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FolderData } from '@/lib/constants';
import { cleanMarkdownContent } from '@/lib/content-utils';

interface ContentPreviewProps {
  folder: FolderData;
  onClose: () => void;
  origin?: { x: number; y: number } | null;
}

interface ExpandedContent {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  body?: string;
}

export function ContentPreview({ folder, onClose, origin }: ContentPreviewProps) {
  const [expandedContent, setExpandedContent] = useState<ExpandedContent | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(false);

  const handleCardClick = async (content: { id: string; title: string; slug: string; description?: string }) => {
    setIsLoadingContent(true);
    setExpandedContent({
      id: content.id,
      title: content.title,
      slug: content.slug,
      excerpt: content.description,
    });

    try {
      const response = await fetch(`/api/content/${folder.id}/${content.slug}`);
      if (response.ok) {
        const data = await response.json();
        setExpandedContent({
          id: content.id,
          title: data.title || content.title,
          slug: content.slug,
          excerpt: data.description || content.description,
          body: data.body ? cleanMarkdownContent(data.body) : undefined,
        });
      }
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setIsLoadingContent(false);
    }
  };

  const handleBack = () => {
    setExpandedContent(null);
  };

  // Calculate animation origin offset from center
  const getOriginOffset = () => {
    if (!origin) return { x: 0, y: 0 };
    const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 : 0;
    const centerY = typeof window !== 'undefined' ? window.innerHeight / 2 : 0;
    return {
      x: origin.x - centerX,
      y: origin.y - centerY,
    };
  };

  const offset = getOriginOffset();

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-40 bg-black/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />

      {/* Modal container */}
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-6 md:p-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="relative flex h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-neutral-900"
          initial={{ 
            scale: 0.3, 
            opacity: 0,
            x: offset.x,
            y: offset.y,
          }}
          animate={{ 
            scale: 1, 
            opacity: 1,
            x: 0,
            y: 0,
          }}
          exit={{ 
            scale: 0.3, 
            opacity: 0,
            x: offset.x,
            y: offset.y,
          }}
          transition={{ 
            type: 'spring', 
            damping: 28, 
            stiffness: 350,
            duration: 0.3,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
            <div className="flex items-center gap-3">
              {expandedContent ? (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                  </svg>
                  {folder.title}
                </button>
              ) : (
                <div>
                  <h2 className="text-lg font-medium text-white">{folder.title}</h2>
                  <p className="text-sm text-neutral-500">{folder.description}</p>
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-white"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              {expandedContent ? (
                <ArticleView 
                  key="article"
                  content={expandedContent} 
                  isLoading={isLoadingContent} 
                />
              ) : (
                <FileList 
                  key="list"
                  folder={folder} 
                  onFileClick={handleCardClick} 
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

// File list view
interface FileListProps {
  folder: FolderData;
  onFileClick: (content: { id: string; title: string; slug: string; description?: string }) => void;
}

function FileList({ folder, onFileClick }: FileListProps) {
  return (
    <motion.div
      className="p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.15 }}
    >
      {folder.contents.length > 0 ? (
        <div className="space-y-1">
          {folder.contents.map((content, index) => (
            <motion.button
              key={content.id}
              className="group w-full rounded-lg p-4 text-left transition-all hover:bg-neutral-800"
              initial={{ opacity: 0, y: 8 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { delay: index * 0.02 },
              }}
              whileHover={{ x: 4 }}
              onClick={() => onFileClick(content)}
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium text-neutral-200 group-hover:text-white">
                    {content.title}
                  </h3>
                  {content.description && (
                    <p className="mt-0.5 truncate text-sm text-neutral-500">
                      {content.description}
                    </p>
                  )}
                </div>
                <svg 
                  className="ml-4 h-4 w-4 flex-shrink-0 text-neutral-600 transition-colors group-hover:text-neutral-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-neutral-500">No documents in this folder</p>
        </div>
      )}
    </motion.div>
  );
}

// Article view
interface ArticleViewProps {
  content: {
    title: string;
    excerpt?: string;
    body?: string;
  };
  isLoading: boolean;
}

function ArticleView({ content, isLoading }: ArticleViewProps) {
  return (
    <motion.div
      className="p-6 md:p-8"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.15 }}
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
        </div>
      ) : content.body ? (
        <article>
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="mb-6 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="mb-4 mt-10 text-xl font-semibold text-white">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="mb-3 mt-8 text-lg font-medium text-white">
                  {children}
                </h3>
              ),
              h4: ({ children }) => (
                <h4 className="mb-2 mt-6 font-medium text-white">
                  {children}
                </h4>
              ),
              p: ({ children }) => (
                <p className="mb-5 leading-relaxed text-neutral-400">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="mb-5 ml-5 list-disc space-y-2 text-neutral-400">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-5 ml-5 list-decimal space-y-2 text-neutral-400">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-white">{children}</strong>
              ),
              em: ({ children }) => (
                <em className="text-neutral-300">{children}</em>
              ),
              a: ({ href, children }) => (
                <a 
                  href={href} 
                  className="text-white underline decoration-neutral-600 underline-offset-2 hover:decoration-white"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                </a>
              ),
              pre: ({ children }) => (
                <pre className="mb-5 overflow-auto rounded-lg bg-neutral-950 p-4 text-sm">
                  {children}
                </pre>
              ),
              code: ({ children, className }) => {
                const isBlock = className?.includes('language-');
                if (isBlock) {
                  return <code className="text-neutral-300">{children}</code>;
                }
                return (
                  <code className="rounded bg-neutral-800 px-1.5 py-0.5 text-sm text-neutral-300">
                    {children}
                  </code>
                );
              },
              blockquote: ({ children }) => (
                <blockquote className="mb-5 border-l-2 border-neutral-700 pl-4 italic text-neutral-500">
                  {children}
                </blockquote>
              ),
              hr: () => <hr className="my-8 border-neutral-800" />,
              table: ({ children }) => (
                <div className="mb-5 overflow-auto">
                  <table className="w-full text-left text-sm">{children}</table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border-b border-neutral-700 pb-2 pr-4 font-medium text-white">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border-b border-neutral-800 py-2 pr-4 text-neutral-400">
                  {children}
                </td>
              ),
            }}
          >
            {content.body}
          </ReactMarkdown>
        </article>
      ) : (
        <div className="py-16 text-center">
          <p className="text-neutral-500">Content not available</p>
        </div>
      )}
    </motion.div>
  );
}
