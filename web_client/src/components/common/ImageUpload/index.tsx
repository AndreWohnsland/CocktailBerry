import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaImage, FaTrashAlt, FaUpload } from 'react-icons/fa';
import { errorToast } from '../../../utils';
import Button from '../Button';

interface ImageUploadProps {
  id?: string;
  onUpload: (file: File) => void;
  onDelete: () => void;
  deleteDisabled?: boolean;
}

/** Picks an image file and uploads it, or deletes the image that is stored. */
const ImageUpload = ({ id, onUpload, onDelete, deleteDisabled = false }: ImageUploadProps) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>();

  const handleUpload = () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      errorToast(t('recipes.selectImageFirst'));
      return;
    }
    onUpload(file);
  };

  return (
    <div className='flex items-center gap-2'>
      {/* the native file input lies invisibly over the box, its own text follows the browser language and cuts off */}
      <div className='input-base input-shell relative min-w-0 font-bold'>
        <FaImage aria-hidden className='shrink-0' />
        <span className='truncate'>{fileName ?? t('recipes.chooseImage')}</span>
        <input
          id={id}
          type='file'
          accept='image/*'
          aria-label={t('recipes.image')}
          ref={fileInputRef}
          onChange={(e) => setFileName(e.target.files?.[0]?.name)}
          className='absolute inset-0 opacity-0 cursor-pointer'
        />
      </div>
      <Button
        icon={FaUpload}
        label=''
        aria-label={t('recipes.uploadImage')}
        className='shrink-0 w-action'
        onClick={handleUpload}
      />
      <Button
        style='danger'
        icon={FaTrashAlt}
        label=''
        aria-label={t('recipes.deleteImage')}
        className='shrink-0 w-action'
        disabled={deleteDisabled}
        onClick={onDelete}
      />
    </div>
  );
};

export default ImageUpload;
