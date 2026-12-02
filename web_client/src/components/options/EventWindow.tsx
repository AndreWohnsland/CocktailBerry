import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEvents } from '../../api/options';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import { JumpToTopButton } from '../common/JumpToTopButton';
import LoadingData from '../common/LoadingData';
import EntryRow from './EntryRow';

const ALL_EVENT_TYPES = 'ALL';

const EventWindow: React.FC = () => {
  const { data, isLoading, error } = useEvents();
  const { t } = useTranslation();
  const [selectedEventType, setSelectedEventType] = useState<string>(ALL_EVENT_TYPES);

  const handleEventTypeChange = (value: string) => {
    setSelectedEventType(value);
  };

  useEffect(() => {
    setSelectedEventType(ALL_EVENT_TYPES);
  }, []);

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  // a type this client does not know yet reads as unknown
  const eventTypeLabel = (eventType: string) => t([`options.eventTypes.${eventType}`, 'options.eventTypes.UNKNOWN']);

  const eventData = data?.data;
  const eventTypeOptions = [ALL_EVENT_TYPES, ...(eventData?.event_keys ?? [])];

  const filteredEvents =
    selectedEventType === ALL_EVENT_TYPES
      ? (eventData?.events ?? [])
      : (eventData?.events ?? []).filter((event) => event.event_type === selectedEventType);

  return (
    <div className='flex grow flex-col w-full max-w-5xl p-3 pt-4'>
      <div className='w-full max-w-xl'>
        <DropDown
          label={t('options.eventType')}
          value={selectedEventType}
          allowedValues={eventTypeOptions.map((value) => ({ value, label: eventTypeLabel(value) }))}
          handleInputChange={handleEventTypeChange}
        />
      </div>
      <div className='grow mt-2'>
        {filteredEvents.map((event, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: ordered from backend
          <EntryRow key={index} chip={eventTypeLabel(event.event_type)} tone='secondary' meta={event.timestamp}>
            {event.additional_info}
          </EntryRow>
        ))}
      </div>
      <JumpToTopButton />
    </div>
  );
};

export default EventWindow;
