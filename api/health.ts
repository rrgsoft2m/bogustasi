import type {VercelLikeRequest, VercelLikeResponse} from './_core';

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({error: 'Method not allowed'});
  }
  return res.status(200).json({ok: true});
}
