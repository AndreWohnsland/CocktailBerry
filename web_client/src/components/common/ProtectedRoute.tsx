import type React from 'react';
import { validateMakerPassword, validateMasterPassword } from '../../api/options';
import { useAuth } from '../../providers/AuthProvider';
import { useConfig } from '../../providers/ConfigProvider';
import { useWaiter } from '../../providers/WaiterProvider';
import type { Waiter } from '../../types/models';
import PasswordPage from './PasswordPage';

interface ProtectedRouteProps {
  children: React.ReactNode;
  setAuthenticated: (password: number) => void;
  passwordName: string;
  authMethod: (password: number) => Promise<{ message: string }>;
  isProtected?: boolean;
  showNfcHint?: boolean;
  /** Shown next to the password prompt. */
  whenLocked?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  setAuthenticated,
  passwordName,
  authMethod,
  isProtected = true,
  showNfcHint = false,
  whenLocked,
}) => {
  if (isProtected) {
    return (
      <>
        <PasswordPage
          passwordName={passwordName}
          setAuthenticated={setAuthenticated}
          authMethod={authMethod}
          showNfcHint={showNfcHint}
        />
        {whenLocked}
      </>
    );
  }

  return <>{children}</>;
};

interface MakerPasswordProtectedProps {
  children: React.ReactNode;
  tabNumber: number;
  whenLocked?: React.ReactNode;
}

const waiterHasPermissionForTab = (waiter: Waiter | null | undefined, tabNumber: number): boolean => {
  if (!waiter) {
    return false;
  }

  const permissionByTab: Record<number, boolean> = {
    0: waiter.permissions.maker,
    1: waiter.permissions.ingredients,
    2: waiter.permissions.recipes,
    3: waiter.permissions.bottles,
  };
  return permissionByTab[tabNumber] ?? false;
};

export const MakerPasswordProtected: React.FC<MakerPasswordProtectedProps> = ({ children, tabNumber, whenLocked }) => {
  const { config } = useConfig();
  const isProtected = config.UI_LOCKED_TABS[tabNumber];
  const { makerAuthenticated, setMakerAuthenticated, setMakerPassword } = useAuth();
  const hasPassword = config.UI_MAKER_PASSWORD;
  const { waiterState, isLoading: isWaiterLoading } = useWaiter();
  const shouldCheckWaiter = Boolean(config.WAITER_MODE && hasPassword && isProtected && !makerAuthenticated);
  const waiterCanBypass = shouldCheckWaiter && waiterHasPermissionForTab(waiterState?.waiter, tabNumber);

  if (shouldCheckWaiter && isWaiterLoading && !waiterState) {
    return null;
  }

  return (
    <ProtectedRoute
      isProtected={hasPassword && isProtected && !makerAuthenticated && !waiterCanBypass}
      showNfcHint={shouldCheckWaiter}
      whenLocked={whenLocked}
      setAuthenticated={(password: number) => {
        setMakerAuthenticated(true);
        setMakerPassword(password);
      }}
      passwordName='Maker'
      authMethod={validateMakerPassword}
    >
      {children}
    </ProtectedRoute>
  );
};

interface MasterPasswordProtectedProps {
  children: React.ReactNode;
  whenLocked?: React.ReactNode;
}

export const MasterPasswordProtected: React.FC<MasterPasswordProtectedProps> = ({ children, whenLocked }) => {
  const { config } = useConfig();
  const { masterAuthenticated, setMasterAuthenticated, setMasterPassword } = useAuth();
  const hasPassword = config.UI_MASTERPASSWORD;
  const { waiterState, isLoading: isWaiterLoading } = useWaiter();
  const shouldCheckWaiter = Boolean(config.WAITER_MODE && hasPassword && !masterAuthenticated);
  const waiterCanBypass = shouldCheckWaiter && Boolean(waiterState?.waiter?.permissions?.options);

  if (shouldCheckWaiter && isWaiterLoading && !waiterState) {
    return null;
  }

  return (
    <ProtectedRoute
      isProtected={hasPassword && !masterAuthenticated && !waiterCanBypass}
      showNfcHint={shouldCheckWaiter}
      whenLocked={whenLocked}
      setAuthenticated={(password: number) => {
        setMasterAuthenticated(true);
        setMasterPassword(password);
      }}
      passwordName='Master'
      authMethod={validateMasterPassword}
    >
      {children}
    </ProtectedRoute>
  );
};
