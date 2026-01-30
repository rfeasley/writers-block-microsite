import { MainLayout } from '@/components/MainLayout';
import { getAllFoldersWithContent } from '@/lib/content-loader';

export default function Home() {
  // Load folders with content at build time / request time
  const folders = getAllFoldersWithContent();

  return <MainLayout folders={folders} />;
}
