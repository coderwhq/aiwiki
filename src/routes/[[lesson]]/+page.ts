import { error } from '@sveltejs/kit';
import { lessons } from '../../lib/lessons';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () => lessons.map(({ path }) => ({ lesson: path.slice(1) }));

export const load: PageLoad = ({ params }) => {
  const index = lessons.findIndex(({ path }) => path === `/${params.lesson ?? ''}`);
  if (index === -1) error(404, '没有找到该知识点');
  return { index };
};
