import { v4 as uuid } from 'uuid'
import { genSuccessData, genErrorData } from '../utils/gen-res-data'
import { ossClient } from '@/lib/oss'
import { getFileExtension } from './util'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File // [file](file://d:\Forth%20Learn\react\image-cut-demo\node_modules\readable-stream\node_modules\isarray\Makefile) 是 FormData key

    const ext = getFileExtension(file.name)

    // oss 文件名： [/](file://d:\Forth%20Learn\react\image-cut-demo\app\api\upload\route.ts) 可自动创建文件夹，`uuid()` 用于避免文件名重复
    const ossFileName = `files/test/${uuid()}.${ext}`

    const result = await ossClient.put(ossFileName, Buffer.from(await file.arrayBuffer()))

    // 构造新的URL前缀
    const customUrl = `https://file-dev.document-ai.top/${ossFileName}`

    // 将自定义URL添加到返回结果中
    const responseData = {
      ...result,
      url: customUrl,
      ossFileName: ossFileName // 同时返回oss文件名，便于后续处理
    }

    return Response.json(genSuccessData(responseData))
  } catch (e) {
    console.error('upload error', e)
    return Response.json(genErrorData('upload error'))
  }
}