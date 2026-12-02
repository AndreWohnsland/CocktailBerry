import { API_URL } from '../../api/common';

interface CocktailImageProps {
  /** Path below the API root. */
  image: string;
  /** Shown when `image` does not load, e.g. a picture only the user can supply. */
  fallbackImage?: string;
  className?: string;
}

// Decorative: every place that shows the picture also shows the name as text.
const CocktailImage = ({ image, fallbackImage, className }: CocktailImageProps) => (
  <img
    src={`${API_URL}${image}`}
    alt=''
    className={`object-cover ${className ?? ''}`}
    onError={
      fallbackImage
        ? (e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `${API_URL}${fallbackImage}`;
          }
        : undefined
    }
  />
);

export default CocktailImage;
