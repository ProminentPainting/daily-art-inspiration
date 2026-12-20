import { store, json } from './_shared.mjs';

export default async () => {
  try {
    const report = await store.get('state/wordpress-media-sync.json', { type: 'json' });
    return json({
      configured: true,
      schedule: 'Daily at 10:00 UTC (11:00 BST in summer)',
      source: 'ProminentPainting.com WordPress Media Library',
      latestRun: report || null,
    });
  } catch (error) {
    console.error('Could not read daily sync status:', error);
    return json({ configured: false, error: 'Daily import status is temporarily unavailable.' }, 500);
  }
};
