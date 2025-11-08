'use client';
import { useState, useCallback } from 'react';
import ImageCropperModal from './ImageCropModal';

interface SelectImageProps {
  onUploadSuccess?: (imageUrl: string) => void;
}

const SelectImage = ({ onUploadSuccess }: SelectImageProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setIsModalOpen(true); // 选择图片后打开弹窗
      };
      reader.readAsDataURL(file);
    }
  };

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedImage('');
  }, []);

  const handleUploadSuccess = useCallback((imageUrl: string) => {
    closeModal();
    onUploadSuccess?.(imageUrl);
  }, [closeModal, onUploadSuccess]);

  return (
    <div>
      <label htmlFor="image-upload">选择图片</label>
      <input
        id="image-upload"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
      />

      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            maxWidth: '95%',     // 增加弹窗最大宽度
            maxHeight: '95%',    // 增加弹窗最大高度
            overflow: 'auto',
            width: '800px'       // 设置固定宽度
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px'
            }}>
              <h3>裁剪图片</h3>
              <button onClick={closeModal}>×</button>
            </div>
            <ImageCropperModal
              image={selectedImage}
              onClose={closeModal}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectImage;