// /favicon.ico for crawlers and apps that ask for it by name (16, 32 and 48 px).
import type { APIRoute } from 'astro';
import { iconIco } from '../lib/icons';

export const GET: APIRoute = () =>
  new Response(iconIco([16, 32, 48]), { headers: { 'Content-Type': 'image/x-icon' } });
