import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { FolderContent, folders as folderConfig } from './constants';

const CONTENT_SOURCE_PATH = path.join(process.cwd(), 'content-source');

export interface ParsedContent {
  id: string;
  title: string;
  slug: string;
  description?: string;
  excerpt: string;
  body: string;
  frontmatter: Record<string, unknown>;
}

/**
 * Load all content files from a folder category
 */
export function loadFolderContent(folderId: string): FolderContent[] {
  const folder = folderConfig.find((f) => f.id === folderId);

  if (!folder || !folder.sourcePath) {
    return [];
  }

  const folderPath = path.join(CONTENT_SOURCE_PATH, folder.sourcePath);

  if (!fs.existsSync(folderPath)) {
    console.warn(`Content folder not found: ${folderPath}`);
    return [];
  }

  const items: FolderContent[] = [];

  function processDirectory(dirPath: string, prefix = '') {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        // Recurse into subdirectory
        processDirectory(fullPath, `${prefix}${entry.name}/`);
      } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
        // Skip _category files
        if (entry.name.startsWith('_')) {
          continue;
        }

        const content = fs.readFileSync(fullPath, 'utf-8');
        const { data, content: body } = matter(content);
        const slug = entry.name.replace(/\.(md|mdx)$/, '');
        const fullSlug = `${prefix}${slug}`;

        // Extract first paragraph as description if not in frontmatter
        let description = data.description as string || '';
        if (!description && body) {
          const firstParagraph = body
            .replace(/^#+\s+.*$/gm, '') // Remove headers
            .replace(/^---[\s\S]*?---/m, '') // Remove frontmatter block
            .trim()
            .split('\n\n')[0];
          description = firstParagraph
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/[*_`]/g, '')
            .slice(0, 150);
          if (description.length === 150) description += '...';
        }

        // Format title nicely
        let title = data.title as string;
        if (!title) {
          // Try to get title from first H1 in content
          const h1Match = body.match(/^#\s+(.+)$/m);
          if (h1Match) {
            title = h1Match[1];
          } else {
            // Format slug as title
            title = slug
              .replace(/-/g, ' ')
              .replace(/^\d+-/, '') // Remove leading numbers
              .replace(/\b\w/g, (c) => c.toUpperCase());
          }
        }

        items.push({
          id: fullSlug,
          title,
          description,
          slug: fullSlug,
        });
      }
    }
  }

  processDirectory(folderPath);

  return items;
}

/**
 * Load a specific content file by folder and slug
 */
export function loadContentBySlug(folderId: string, slug: string): ParsedContent | null {
  const folder = folderConfig.find((f) => f.id === folderId);

  if (!folder || !folder.sourcePath) {
    return null;
  }

  const basePath = path.join(CONTENT_SOURCE_PATH, folder.sourcePath);

  // Try different file extensions and paths
  const possiblePaths = [
    path.join(basePath, `${slug}.md`),
    path.join(basePath, `${slug}.mdx`),
    path.join(basePath, slug, 'index.md'),
    path.join(basePath, slug, 'index.mdx'),
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const { data, content: body } = matter(content);

      // Generate excerpt (first 200 chars of body, stripped of markdown)
      const plainText = body
        .replace(/^#+\s+.*$/gm, '') // Remove headers
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convert links to text
        .replace(/[*_`]/g, '') // Remove emphasis markers
        .replace(/\n+/g, ' ') // Replace newlines with spaces
        .trim();

      const excerpt = plainText.slice(0, 200) + (plainText.length > 200 ? '...' : '');

      // Get title from frontmatter or first H1
      let title = data.title as string;
      if (!title) {
        const h1Match = body.match(/^#\s+(.+)$/m);
        if (h1Match) {
          title = h1Match[1];
        } else {
          title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        }
      }

      return {
        id: slug,
        title,
        slug,
        description: data.description as string | undefined,
        excerpt,
        body,
        frontmatter: data,
      };
    }
  }

  return null;
}

/**
 * Get all folders with their content loaded
 */
export function getAllFoldersWithContent() {
  return folderConfig.map((folder) => ({
    ...folder,
    contents: loadFolderContent(folder.id),
  }));
}
