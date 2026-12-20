// /apple-touch-icon.png: 180 px, square corners (iOS rounds it), used when the site is saved to a home screen.
import type { APIRoute } from 'astro';
import { iconPng } from '../lib/icons';

export const GET: APIRoute = () =>
  new Response(iconPng(180, true), { headers: { 'Content-Type': 'image/png' } });
