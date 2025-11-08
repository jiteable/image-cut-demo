import { PrismaClient } from '@prisma/client';
import { genSuccessData, genErrorData } from '../utils/gen-res-data';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    // 验证URL是否存在
    if (!url) {
      return Response.json(genErrorData('缺少图片URL'));
    }

    // 保存到数据库
    const image = await prisma.image.create({
      data: {
        url: url
      }
    });

    return Response.json(genSuccessData(image));
  } catch (error) {
    console.error('保存图片信息失败:', error);
    return Response.json(genErrorData('保存图片信息失败'));
  }
}

// 获取所有图片
export async function GET() {
  try {
    const images = await prisma.image.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return Response.json(genSuccessData(images));
  } catch (error) {
    console.error('获取图片列表失败:', error);
    return Response.json(genErrorData('获取图片列表失败'));
  }
}