import { NextResponse } from 'next/server';
import { loadContentBySlug } from '@/lib/content-loader';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ folder: string; slug: string[] }> }
) {
  const { folder, slug } = await params;
  const slugPath = slug.join('/');
  
  const content = loadContentBySlug(folder, slugPath);
  
  if (!content) {
    return NextResponse.json({ error: 'Content not found' }, { status: 404 });
  }
  
  return NextResponse.json(content);
}
