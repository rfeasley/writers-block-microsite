// Folder configuration for the 3x3 grid
// 6 categories from content-source repo + 3 brand folders

export interface FolderContent {
  id: string;
  title: string;
  description: string;
  slug: string;
}

export interface FolderData {
  id: string;
  title: string;
  description: string;
  icon: string;
  sourcePath: string | null;
  color: string;
  contents: FolderContent[];
  isBrand?: boolean; // For Cash App, Square, Afterpay
}

export const folders: FolderData[] = [
  // Row 1
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Core writing principles and guidelines',
    icon: '📐',
    sourcePath: 'docs/foundations',
    color: '#ffffff',
    contents: [],
  },
  {
    id: 'product',
    title: 'Product',
    description: 'Product writing standards and patterns',
    icon: '📱',
    sourcePath: 'docs/product',
    color: '#ffffff',
    contents: [],
  },
  {
    id: 'creative',
    title: 'Creative',
    description: 'Creative writing and brand voice',
    icon: '✨',
    sourcePath: 'docs/creative',
    color: '#ffffff',
    contents: [],
  },

  // Row 2
  {
    id: 'support',
    title: 'Support',
    description: 'Support content guidelines',
    icon: '💬',
    sourcePath: 'docs/support',
    color: '#ffffff',
    contents: [],
  },
  {
    id: 'ai',
    title: 'AI',
    description: 'AI writing tools and guidelines',
    icon: '🤖',
    sourcePath: 'docs/ai',
    color: '#ffffff',
    contents: [],
  },
  {
    id: 'terminology',
    title: 'Terminology',
    description: 'Standard terms and definitions',
    icon: '📖',
    sourcePath: 'docs/terminology',
    color: '#ffffff',
    contents: [],
  },

  // Row 3 - Brand folders
  {
    id: 'cashapp',
    title: 'Cash App',
    description: 'Cash App writing guidelines',
    icon: '$',
    sourcePath: null,
    color: '#00d632',
    contents: [],
    isBrand: true,
  },
  {
    id: 'square',
    title: 'Square',
    description: 'Square writing guidelines',
    icon: '□',
    sourcePath: null,
    color: '#ffffff',
    contents: [],
    isBrand: true,
  },
  {
    id: 'afterpay',
    title: 'Afterpay',
    description: 'Afterpay writing guidelines',
    icon: 'A',
    sourcePath: null,
    color: '#b2fce4',
    contents: [],
    isBrand: true,
  },
];

// Animation timing constants
export const TIMING = {
  LOADING_DURATION: 1800,
  CROSS_DISSOLVE: 400,
  FOLDER_HOVER: 200,
  FOLDER_OPEN: 400,
  VIEW_TRANSITION: 600,
  CONTENT_EXPAND: 400,
};
