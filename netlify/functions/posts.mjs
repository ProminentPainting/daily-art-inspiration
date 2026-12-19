import { json, getAllPosts } from './_shared.mjs';
export default async () => {
  try {
    const posts = await getAllPosts();
    return json({ posts: posts.map(({ contentHtml, ...post }) => ({ ...post, imageUrl: '/.netlify/functions/image?slug=' + encodeURIComponent(post.slug) })) });
  } catch (error) {
    console.error('Could not load gallery posts:', error);
    return json({ error: 'The gallery is temporarily unavailable.' }, 500);
  }
};
