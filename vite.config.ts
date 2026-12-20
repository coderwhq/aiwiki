import { sveltekit } from '@sveltejs/kit/vite';
import vercel from '@sveltejs/adapter-vercel';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [sveltekit({ adapter: vercel() })] });
