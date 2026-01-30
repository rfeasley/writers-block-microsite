/**
 * Clean markdown content by removing Docusaurus-specific syntax
 */
export function cleanMarkdownContent(content: string): string {
  return content
    // Remove Docusaurus admonitions (:::note, :::tip, :::info, :::warning, :::danger)
    .replace(/^:::\w+.*$/gm, '')
    .replace(/^:::$/gm, '')
    // Remove import statements
    .replace(/^import\s+.*$/gm, '')
    // Remove export statements  
    .replace(/^export\s+.*$/gm, '')
    // Remove JSX/MDX components
    .replace(/<[A-Z][^>]*>[\s\S]*?<\/[A-Z][^>]*>/g, '')
    .replace(/<[A-Z][^>]*\/>/g, '')
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Remove frontmatter if still present
    .replace(/^---[\s\S]*?---\n?/m, '')
    // Remove multiple consecutive blank lines
    .replace(/\n{3,}/g, '\n\n')
    // Trim whitespace
    .trim();
}

/**
 * Format title by cleaning up common patterns
 */
export function formatTitle(title: string): string {
  return title
    .replace(/^\d+[-_.]\s*/, '') // Remove leading numbers
    .replace(/-/g, ' ')
    .trim();
}
