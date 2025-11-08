/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';

interface ImageCropperModalProps {
  image: string;
  onClose: () => void;
  onUploadSuccess: (imageUrl: string) => void;
}

const ImageCropperModal = ({ image, onClose, onUploadSuccess }: ImageCropperModalProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(1 / 1); // 宽高比（默认4:3）
  const [croppedCanvas, setCroppedCanvas] = useState<HTMLCanvasElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cropShape, setCropShape] = useState<'rect' | 'round'>('rect'); // 添加裁剪形状状态
  const croppedAreaPixelsRef = useRef<any>(null);

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    // 保存裁剪区域信息到ref中
    croppedAreaPixelsRef.current = croppedAreaPixels;
  }, []);

  // 提取裁剪图像并自动上传的函数
  const getCroppedImageAndUpload = useCallback(async () => {
    if (!croppedAreaPixelsRef.current || !image) return;

    setUploading(true);
    try {
      const croppedAreaPixels = croppedAreaPixelsRef.current;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = image;

      // 使用Promise来确保图片加载完成
      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          try {
            const { width, height } = croppedAreaPixels;
            canvas.width = width;
            canvas.height = height;

            if (!ctx) {
              reject(new Error('无法获取 Canvas 2D 上下文'));
              return;
            }

            // 绘制裁剪区域
            ctx.drawImage(
              img,
              croppedAreaPixels.x,
              croppedAreaPixels.y,
              croppedAreaPixels.width,
              croppedAreaPixels.height,
              0,
              0,
              width,
              height
            );

            // 保存裁剪后的canvas到状态中
            setCroppedCanvas(canvas);
            resolve();
          } catch (error) {
            reject(error);
          }
        };

        img.onerror = () => {
          reject(new Error('图片加载失败'));
        };
      });

      // 自动上传裁剪后的图片
      // 将canvas转换为blob
      canvas.toBlob(async (blob) => {
        if (!blob) {
          throw new Error('无法从canvas创建blob');
        }

        try {
          // 创建FormData对象
          const formData = new FormData();
          formData.append('file', blob, 'cropped-image.png');

          // 上传到服务器API
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          const result = await response.json();

          if (result.errno === 0) {
            // 上传成功，保存URL到数据库
            const imageUrl = result.data.url; // 使用自定义URL格式

            // 调用API保存到数据库
            const dbResponse = await fetch('/api/images', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ url: imageUrl }),
            });

            const dbResult = await dbResponse.json();

            if (dbResult.errno === 0) {
              onUploadSuccess(imageUrl);
            } else {
              throw new Error(dbResult.msg || '保存数据库失败');
            }
          } else {
            throw new Error(result.msg || '上传失败');
          }
        } catch (error) {
          console.error('上传错误:', error);
          alert(`上传失败: ${(error as Error).message}`);
        } finally {
          setUploading(false);
        }
      }, 'image/png');
    } catch (error) {
      console.error('裁剪错误:', error);
      alert(`裁剪失败: ${(error as Error).message}`);
      setUploading(false);
    }
  }, [image, onUploadSuccess]);

  // 下载裁剪后的图片
  const downloadCroppedImage = useCallback(() => {
    if (!croppedCanvas) return;

    // 将canvas转换为数据URL
    const dataUrl = croppedCanvas.toDataURL('image/png');

    // 创建下载链接
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'cropped-image.png'; // 设置下载文件名
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [croppedCanvas]);

  // 获取裁剪后图片的URL
  const getCroppedImageUrl = useCallback(() => {
    if (!croppedCanvas) return null;

    // 返回裁剪后图片的DataURL
    return croppedCanvas.toDataURL('image/png');
  }, [croppedCanvas]);

  return (
    <div>
      {/* 添加裁剪形状选择控件 */}
      <div className="mb-2.5 flex items-center">
        <label className="mr-2.5">裁剪形状:</label>
        <select
          value={cropShape}
          onChange={(e) => setCropShape(e.target.value as 'rect' | 'round')}
          aria-label="选择裁剪形状"
          className="crop-shape-select rounded border border-gray-300 bg-white px-1 py-1.5 mr-2.5"
        >
          <option value="rect">方形</option>
          <option value="round">圆形</option>
        </select>
      </div>

      <div className="relative w-full h-[500px]">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          cropShape={cropShape} // 使用状态中的裁剪形状
          showGrid={false}
        />
      </div>

      {/* 操作按钮 */}
      <div className="mt-2.5 flex gap-2.5">
        <button
          onClick={getCroppedImageAndUpload}
          disabled={!image || uploading}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          {uploading ? '处理中...' : '确定裁剪'}
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-500 text-white rounded"
        >
          取消
        </button>
        {croppedCanvas && (
          <button
            onClick={downloadCroppedImage}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            下载图片
          </button>
        )}
      </div>

      {/* 显示裁剪后的图片 */}
      {croppedCanvas && (
        <div className="mt-5">
          <h3 className="text-lg font-semibold mb-2.5">裁剪结果:</h3>
          <div>
            <canvas ref={(el) => {
              if (el && croppedCanvas) {
                el.width = croppedCanvas.width;
                el.height = croppedCanvas.height;
                const ctx = el.getContext('2d');
                if (ctx) {
                  ctx.drawImage(croppedCanvas, 0, 0);
                }
              }
            }} className="max-w-[400px] h-auto" />
          </div>
          {/* 显示图片URL */}
          <div className="mt-2.5">
            <label htmlFor="cropped-image-url" className="block mb-1">裁剪后图片URL:</label>
            <textarea
              id="cropped-image-url"
              readOnly
              value={getCroppedImageUrl() || ''}
              placeholder="裁剪后的图片 URL 将显示在这里"
              className="w-full min-h-[60px] border border-gray-300 rounded p-2 cropped-url-textarea"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageCropperModal;