import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_FILES = 5;
const list = { id: true, fileName: true, mimeType: true, size: true, createdAt: true } as const;

// The type is read from the file itself, not from what the browser claims.
function typeOf(bytes: Buffer): string | null {
  if (bytes.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  return null;
}

async function sendFile(res: Response, where: { id: string; providerId?: string }) {
  const doc = await prisma.providerDocument.findFirst({ where });
  if (!doc) {
    res.status(404).json({ message: 'Document not found' });
    return;
  }
  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`);
  res.send(Buffer.from(doc.data));
}

export const documentController = {
  async mine(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.providerDocument.findMany({ where: { providerId: req.user!.id }, select: list, orderBy: { createdAt: 'asc' } });
    res.json({ data });
  },

  async upload(req: AuthRequest, res: Response): Promise<void> {
    const body = z.object({ fileName: z.string().trim().min(1).max(150), data: z.string().min(1) }).parse(req.body);
    const bytes = Buffer.from(body.data, 'base64');
    const mimeType = typeOf(bytes);
    if (!mimeType) {
      res.status(400).json({ message: 'Only PDF, JPG and PNG files are accepted' });
      return;
    }
    if (bytes.length > MAX_BYTES) {
      res.status(413).json({ message: 'File is too large' });
      return;
    }
    const providerId = req.user!.id;
    if ((await prisma.providerDocument.count({ where: { providerId } })) >= MAX_FILES) {
      res.status(409).json({ message: 'Too many documents; delete one first' });
      return;
    }
    const doc = await prisma.providerDocument.create({
      data: { providerId, fileName: body.fileName, mimeType, size: bytes.length, data: bytes },
      select: list,
    });
    res.status(201).json(doc);
  },

  // Once approved, the documents stay as the record of what was checked.
  async remove(req: AuthRequest, res: Response): Promise<void> {
    const { count } = await prisma.providerDocument.deleteMany({
      where: { id: req.params.id, providerId: req.user!.id, provider: { isApproved: false } },
    });
    res.status(count ? 204 : 409).end();
  },

  download: (req: AuthRequest, res: Response) => sendFile(res, { id: req.params.id, providerId: req.user!.id }),
  adminDownload: (req: AuthRequest, res: Response) => sendFile(res, { id: req.params.id }),
  async adminList(req: AuthRequest, res: Response): Promise<void> {
    const data = await prisma.providerDocument.findMany({ where: { providerId: req.params.id }, select: list, orderBy: { createdAt: 'asc' } });
    res.json({ data });
  },
};
