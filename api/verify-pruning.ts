import {parseJsonBody, verifyPruningCore} from './_core';
import type {VercelLikeRequest, VercelLikeResponse} from './_core';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Faqat POST so‘rovlari qo‘llab-quvvatlanadi.'});
  }

  const body = parseJsonBody<{
    beforeBase64?: string;
    beforeMimeType?: string;
    afterBase64?: string;
    afterMimeType?: string;
    species?: string;
  }>(req.body);

  const result = await verifyPruningCore(body);
  return res.status(result.status).json(result.payload);
}
