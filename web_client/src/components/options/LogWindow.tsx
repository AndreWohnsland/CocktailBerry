import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLog } from '../../api/options';
import type { LogKey, LogLevel } from '../../types/models';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import { JumpToTopButton } from '../common/JumpToTopButton';
import LoadingData from '../common/LoadingData';
import EntryRow from './EntryRow';

// Lines of the parsed log files, see `_parse_log` in the backend: "LEVEL | message (3x, latest: date)".
const LOG_LINE = /^(\w+)\s*\| (.*) \((\d+)x, latest: (.+)\)$/;

const levelTone = (level: string) => {
  if (level === 'WARNING') return 'secondary';
  if (level === 'ERROR' || level === 'CRITICAL') return 'danger';
  return 'muted';
};

const LogLine: React.FC<{ line: string }> = ({ line }) => {
  const match = LOG_LINE.exec(line);
  // the debug log holds raw tracebacks
  if (!match) return <div className='py-2.5 border-b border-border last:border-b-0 wrap-anywhere'>{line}</div>;
  const [, level, message, count, latest] = match;
  return (
    <EntryRow chip={level} tone={levelTone(level)} meta={latest} trailing={count === '1' ? undefined : `${count}x`}>
      {message}
    </EntryRow>
  );
};

const LogWindow: React.FC = () => {
  const { t } = useTranslation();
  const [logKey, setLogKey] = useState<LogKey>('production');
  const [minLevel, setMinLevel] = useState<LogLevel>('DEBUG');
  const { data, isLoading, error } = useLog(logKey, minLevel);

  const logOptions: Record<LogKey, string> = {
    production: t('options.logFileProduction'),
    service: t('options.logFileService'),
    debug: t('options.logFileDebug'),
    resources: t('options.logFileResources'),
  };
  const levelOptions: Record<LogLevel, string> = {
    DEBUG: t('options.logLevelAll'),
    INFO: t('options.logLevelInfo'),
    WARNING: t('options.logLevelWarning'),
    ERROR: t('options.logLevelError'),
  };

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  return (
    <div className='flex grow flex-col w-full max-w-5xl p-3 pt-4'>
      <div className='flex gap-2 w-full max-w-xl'>
        <DropDown
          label={t('options.logFile')}
          value={logKey}
          allowedValues={logOptions}
          handleInputChange={(value) => setLogKey(value as LogKey)}
        />
        {logKey !== 'debug' && (
          <DropDown
            label={t('options.logLevel')}
            value={minLevel}
            allowedValues={levelOptions}
            handleInputChange={(value) => setMinLevel(value as LogLevel)}
          />
        )}
      </div>
      <div className='grow mt-2'>
        {data?.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: ordered from backend
          <LogLine key={index} line={line} />
        ))}
      </div>
      <JumpToTopButton />
    </div>
  );
};

export default LogWindow;
