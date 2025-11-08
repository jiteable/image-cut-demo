/* eslint-disable @typescript-eslint/no-explicit-any */
import sharp from 'sharp';

export default async function handler(req: any, res: any) {
  const { imageBuffer, left, top, width, height } = req.body;
  const processedImage = await sharp(imageBuffer)
    .extract({ left, top, width, height })
    .toBuffer();
  res.status(200).json({ image: processedImage.toString('base64') });
}