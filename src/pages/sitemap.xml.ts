import type { APIRoute } from 'astro';
import { getProjectLinks } from '../lib/cms';

export const GET: APIRoute = async ({ site }) => {
  const projects = await getProjectLinks();
  const urls = ['/', ...projects.map(p => '/projects/' + encodeURIComponent(p.slug))];
  const entries = urls.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
