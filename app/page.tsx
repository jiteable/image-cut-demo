"use client";

import SelectImage from "@/components/SelectImage";
import { useState } from "react";
import styles from './page.module.css';

export default function Home() {
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  const handleUploadSuccess = (imageUrl: string) => {
    setUploadedImageUrl(imageUrl);
    console.log('图片上传成功:', imageUrl);
  };

  return (
    <div>
      <h1>图片裁剪上传演示</h1>
      <SelectImage onUploadSuccess={handleUploadSuccess} />

      {uploadedImageUrl && (
        <div className={styles.uploadedImageContainer}>
          <h2>上传成功的图片:</h2>
          <img
            src={uploadedImageUrl}
            alt="Uploaded"
            className={styles.uploadedImage}
          />
          <p>图片URL: {uploadedImageUrl}</p>
        </div>
      )}
    </div>
  );
}
