import Chip from '../common/Chip';
import CocktailImage from './CocktailImage';

interface CocktailTileProps {
  name: string;
  image: string;
  fallbackImage?: string;
  badge?: string;
  price?: string;
  /** Greyed and not clickable; pass the reason as `badge` so it does not rely on colour alone. */
  unavailable?: boolean;
  onClick: () => void;
}

const CocktailTile = ({
  name,
  image,
  fallbackImage,
  badge,
  price,
  unavailable = false,
  onClick,
}: CocktailTileProps) => (
  <button
    type='button'
    disabled={unavailable}
    onClick={onClick}
    className={`flex flex-col overflow-hidden rounded-2xl border-2 ${
      unavailable
        ? 'border-border bg-track text-muted cursor-not-allowed'
        : 'pressable border-primary bg-primary text-on-primary active:border-secondary active:bg-secondary active:text-on-secondary'
    }`}
  >
    <span className='relative block w-full'>
      <CocktailImage
        image={image}
        fallbackImage={fallbackImage}
        className={`block w-full aspect-square short:aspect-4/3 ${unavailable ? 'grayscale opacity-35' : ''}`}
      />
      {/* opposite corners: both chips together are wider than a phone tile */}
      {badge && (
        <span className='absolute top-2 left-2 flex'>
          <Chip tone='onPhoto'>{badge}</Chip>
        </span>
      )}
      {price && (
        <span className='absolute bottom-2 right-2 flex'>
          <Chip tone='highlight'>{price}</Chip>
        </span>
      )}
    </span>
    <span className='grow flex items-center justify-center p-2 text-label font-bold text-center leading-tight'>
      {name}
    </span>
  </button>
);

export default CocktailTile;
