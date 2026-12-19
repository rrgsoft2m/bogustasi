import {askAgronomistCore, parseJsonBody} from './_core';
import type {VercelLikeRequest, VercelLikeResponse} from './_core';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({error: 'Faqat POST so‘rovlari qo‘llab-quvvatlanadi.'});
  }

  const body = parseJsonBody<{
    question?: string;
    context?: string;
  }>(req.body);

  const result = await askAgronomistCore(body);
  return res.status(result.status).json(result.payload);
}
