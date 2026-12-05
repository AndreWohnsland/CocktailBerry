import { useTranslation } from 'react-i18next';
import { FaExternalLinkAlt } from 'react-icons/fa';
import type { AboutInfo } from '../../types/models';
import ModalFrame from '../common/ModalFrame';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  aboutInfo: AboutInfo | undefined;
}

const AboutModal = ({ isOpen, onClose, aboutInfo }: AboutModalProps) => {
  const { t } = useTranslation();

  const formatText = (text: string) => {
    return text.split('\n').map((line, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: Static text, no reordering
      <div key={index}>{line}</div>
    ));
  };

  return (
    <ModalFrame
      isOpen={isOpen}
      compact
      title={t('options.about')}
      onClose={onClose}
      footer={
        <p className='w-full text-center'>
          <span className='text-muted mr-2'>{t('options.documentation')}</span>
          <a
            href='https://cocktailberry.org'
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 text-content underline'
          >
            cocktailberry.org
            <FaExternalLinkAlt size={16} aria-hidden='true' />
          </a>
        </p>
      }
    >
      <div className='py-6 text-muted text-center leading-relaxed space-y-4'>
        {aboutInfo ? (
          formatText(
            t('options.aboutText', {
              version: aboutInfo.version,
              platform: aboutInfo.platform,
              pythonVersion: aboutInfo.python_version,
              webVersion: __WEB_VERSION__,
            }),
          )
        ) : (
          <span>{t('skeletons.loadingData')}</span>
        )}
      </div>
    </ModalFrame>
  );
};

export default AboutModal;
