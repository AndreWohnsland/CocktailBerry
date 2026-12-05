import type React from 'react';
import { useTranslation } from 'react-i18next';
import { deleteRandomImage, uploadRandomImage } from '../../api/options';
import { confirmAndExecute, executeAndShow } from '../../utils';
import ImageUpload from '../common/ImageUpload';

const RandomImageUpload: React.FC = () => {
  const { t } = useTranslation();

  return (
    <ImageUpload
      onUpload={(file) => executeAndShow(() => uploadRandomImage(file))}
      onDelete={() => confirmAndExecute(t('recipes.deleteExistingImage'), deleteRandomImage)}
    />
  );
};

export default RandomImageUpload;
