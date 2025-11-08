import imageCompression from 'browser-image-compression';

export const compressImage = async (file: File) => {
  const options = {
    maxSizeMB: 1, // 最大1MB
    maxWidthOrHeight: 1024, // 最大分辨率
    useWebWorker: true,
  };
  return await imageCompression(file, options);
};
