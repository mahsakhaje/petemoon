import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const MAX_BYTES = 1024 * 1024;

// The type is read from the file itself, not from what the browser claims.
function typeOf(bytes: Buffer): string | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  return null;
}

export const photoController = {
  async upload(req: AuthRequest, res: Response): Promise<void> {
    const { data } = z.object({ data: z.string().min(1) }).parse(req.body);
    const bytes = Buffer.from(data, 'base64');
    const mimeType = typeOf(bytes);
    if (!mimeType) {
      res.status(400).json({ message: 'Only JPG and PNG pictures are accepted' });
      return;
    }
    if (bytes.length > MAX_BYTES) {
      res.status(413).json({ message: 'Picture is too large' });
      return;
    }
    const providerId = req.user!.id;
    await prisma.providerPhoto.upsert({ where: { providerId }, create: { providerId, mimeType, data: bytes }, update: { mimeType, data: bytes } });
    // Relative to the API, so it stays right if the address changes. The number defeats old cached copies.
    const imageUrl = `/api/providers/${providerId}/photo?v=${Date.now()}`;
    await prisma.provider.update({ where: { id: providerId }, data: { imageUrl } });
    res.status(201).json({ imageUrl });
  },

  async remove(req: AuthRequest, res: Response): Promise<void> {
    const providerId = req.user!.id;
    await prisma.providerPhoto.deleteMany({ where: { providerId } });
    await prisma.provider.update({ where: { id: providerId }, data: { imageUrl: null } });
    res.status(204).end();
  },

  async show(req: AuthRequest, res: Response): Promise<void> {
    const photo = await prisma.providerPhoto.findUnique({ where: { providerId: req.params.id } });
    if (!photo) {
      res.status(404).json({ message: 'No picture' });
      return;
    }
    res.setHeader('Content-Type', photo.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(photo.data));
  },
};
