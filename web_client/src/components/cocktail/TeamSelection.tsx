import type React from 'react';
import { useTranslation } from 'react-i18next';
import Modal from 'react-modal';
import { useConfig } from '../../providers/ConfigProvider';
import Button from '../common/Button';

interface TeamSelectionProps {
  isOpen: boolean;
  amount: number;
  prepareCocktail: (amount: number, teamName: string) => void;
  onClose: () => void;
}

const TeamSelection: React.FC<TeamSelectionProps> = ({ isOpen, amount, prepareCocktail, onClose }) => {
  const { config } = useConfig();
  const { t } = useTranslation();

  const handleTeamSelection = (teamName: string) => {
    prepareCocktail(amount, teamName);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} className='modal dialog' overlayClassName='overlay z-30'>
      <div className='flex flex-col gap-5 px-1.5 pt-2.5 pb-1.5'>
        <h2 className='text-title font-bold'>{t('cocktails.selectTeam')}</h2>
        <div className='grid grid-cols-2 gap-2.5'>
          {config.TEAM_BUTTON_NAMES.map((teamName, index) => {
            const buttonClasses = ['button-primary-filled', 'button-secondary-filled', 'button-neutral-filled'];
            const buttonClass = buttonClasses[index % buttonClasses.length];
            return (
              <button
                type='button'
                key={teamName}
                className={`${buttonClass} min-h-14 min-w-0 px-2 text-label wrap-anywhere`}
                onClick={() => handleTeamSelection(teamName)}
              >
                {teamName}
              </button>
            );
          })}
        </div>
        <Button label={t('cancel')} onClick={onClose} />
      </div>
    </Modal>
  );
};

export default TeamSelection;
