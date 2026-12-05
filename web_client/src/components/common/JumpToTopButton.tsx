import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaArrowUp } from 'react-icons/fa';
import Button from './Button';

export const JumpToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const updateVisibility = () => {
      const root = document.documentElement;
      const canScroll = root.scrollHeight > root.clientHeight;
      const isAtTop = window.scrollY <= 0;
      setIsVisible(canScroll && !isAtTop);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);

    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Button
      icon={FaArrowUp}
      iconSize={24}
      label=''
      aria-label={t('scrollToTop')}
      className='sticky-bottom self-end w-14 m-2 mb-3'
      onClick={scrollToTop}
    />
  );
};
