import type React from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router';
import { ToastContainer } from 'react-toastify';
import { useIssues } from './api/options.ts';
import AvailableBottles from './components/bottle/AvailableBottles.tsx';
import BottleList from './components/bottle/BottleList.tsx';
import CocktailList from './components/cocktail/CocktailList.tsx';
import ConfirmDialog from './components/common/ConfirmDialog.tsx';
import GettingConfiguration from './components/common/GettingConfiguration';
import { MakerPasswordProtected, MasterPasswordProtected } from './components/common/ProtectedRoute.tsx';
import RestrictedModePrompt from './components/common/RestrictedModePrompt.tsx';
import IssuePage from './components/IssuePage.tsx';
import IngredientList from './components/ingredient/IngredientList.tsx';
import PageHeader from './components/layout/PageHeader.tsx';
import { LockedSubPageNav, SectionLayout, SubPageLayout } from './components/layout/ShellLayout.tsx';
import SubPageHeader from './components/layout/SubPageHeader.tsx';
import AccessPointManager from './components/options/AccessPointManager.tsx';
import AddonManager from './components/options/AddonManager.tsx';
import CalibrationWindow from './components/options/CalibrationWindow.tsx';
import ConfigWindow from './components/options/ConfigWindow.tsx';
import DataWindow from './components/options/DataWindow.tsx';
import EventWindow from './components/options/EventWindow.tsx';
import LogWindow from './components/options/LogWindow.tsx';
import NewsWindow from './components/options/NewsWindow.tsx';
import OptionWindow from './components/options/OptionWindow.tsx';
import ScaleCalibrationWindow from './components/options/ScaleCalibrationWindow.tsx';
import SumupManager from './components/options/SumupManager.tsx';
import TimeManager from './components/options/TimeManager.tsx';
import WaiterWindow from './components/options/WaiterWindow.tsx';
import WifiManager from './components/options/WifiManager.tsx';
import RecipeCalculator from './components/recipe/RecipeCalculator.tsx';
import RecipeList from './components/recipe/RecipeList.tsx';
import ResourceWindow from './components/resources/ResourceWindow.tsx';
import { Tabs } from './constants/tabs.ts';
import useAxiosInterceptors from './hooks/useAxiosInterceptors.ts';
import { useConfig } from './providers/ConfigProvider.tsx';
import { hastNotIgnoredStartupIssues } from './utils.tsx';

type Guard = { tab: number } | 'master' | null;

const guarded = (guard: Guard, page: React.ReactNode, whenLocked?: React.ReactNode) => {
  if (guard === null) return page;
  if (guard === 'master') return <MasterPasswordProtected whenLocked={whenLocked}>{page}</MasterPasswordProtected>;
  return (
    <MakerPasswordProtected tabNumber={guard.tab} whenLocked={whenLocked}>
      {page}
    </MakerPasswordProtected>
  );
};

const maker = (tab: number): Guard => ({ tab });

// the pages a nav item leads to
const SECTION_PAGES = [
  { path: 'cocktails', title: 'header.cocktails', guard: maker(Tabs.Maker), page: <CocktailList /> },
  { path: 'manage/ingredients', title: 'header.ingredients', guard: maker(Tabs.Ingredients), page: <IngredientList /> },
  { path: 'manage/recipes', title: 'header.recipes', guard: maker(Tabs.Recipes), page: <RecipeList /> },
  { path: 'manage/bottles', title: 'header.bottles', guard: maker(Tabs.Bottles), page: <BottleList /> },
  { path: 'options', title: 'header.options', guard: 'master', page: <OptionWindow /> },
  { path: 'issues', title: 'issues.systemIssues', guard: null, page: <IssuePage /> },
] as const;

// Back of a sub-page leads to its parent path
const SUB_PAGES = [
  {
    path: 'manage/bottles/available',
    title: 'bottles.availableTitle',
    width: 'medium',
    guard: maker(Tabs.Bottles),
    page: <AvailableBottles />,
  },
  {
    path: 'options/recipe-calculation',
    title: 'recipeCalculation.title',
    width: 'medium',
    guard: maker(Tabs.Recipes),
    page: <RecipeCalculator />,
  },
  {
    path: 'options/configuration',
    title: 'options.configuration',
    width: 'medium',
    guard: 'master',
    page: <ConfigWindow />,
  },
  { path: 'options/data', title: 'options.data', width: 'medium', guard: 'master', page: <DataWindow /> },
  { path: 'options/events', title: 'options.events', width: 'narrow', guard: 'master', page: <EventWindow /> },
  { path: 'options/logs', title: 'options.logs', width: 'medium', guard: 'master', page: <LogWindow /> },
  { path: 'options/news', title: 'options.news', width: 'narrow', guard: 'master', page: <NewsWindow /> },
  { path: 'options/wifi', title: 'options.wifi', width: 'narrow', guard: 'master', page: <WifiManager /> },
  { path: 'options/ap', title: 'options.accessPoint', width: 'narrow', guard: 'master', page: <AccessPointManager /> },
  { path: 'options/addons', title: 'options.addons', width: 'medium', guard: 'master', page: <AddonManager /> },
  {
    path: 'options/calibration',
    title: 'options.calibration',
    width: 'narrow',
    guard: 'master',
    page: <CalibrationWindow />,
  },
  {
    path: 'options/scale-calibration',
    title: 'options.scaleCalibration',
    width: 'narrow',
    guard: 'master',
    page: <ScaleCalibrationWindow />,
  },
  { path: 'options/time', title: 'options.adjustTime', width: 'narrow', guard: 'master', page: <TimeManager /> },
  {
    path: 'options/resources',
    title: 'options.systemResourceUsage',
    width: 'medium',
    guard: 'master',
    page: <ResourceWindow />,
  },
  { path: 'options/sumup', title: 'options.sumup', width: 'narrow', guard: 'master', page: <SumupManager /> },
  { path: 'options/waiters', title: 'options.waiters', width: 'medium', guard: 'master', page: <WaiterWindow /> },
] as const;

function App() {
  const { config } = useConfig();
  const { t } = useTranslation();
  useAxiosInterceptors();
  const navigate = useNavigate();
  const { data: issues } = useIssues();

  useEffect(() => {
    if (hastNotIgnoredStartupIssues(issues)) {
      navigate('/issues');
    }
  }, [issues, navigate]);

  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  // The window is the scroller and outlives the route: a new page starts at the top, browser back keeps its restored position.
  // Back from a sub-page returns to where its parent was left.
  const scrollPositions = useRef<Record<string, number>>({});
  const previousPath = useRef(pathname);
  useLayoutEffect(() => {
    if (navigationType !== 'POP') {
      const backToParent = previousPath.current.startsWith(`${pathname}/`);
      window.scrollTo(0, backToParent ? (scrollPositions.current[pathname] ?? 0) : 0);
    }
    previousPath.current = pathname;
    const remember = () => {
      scrollPositions.current[pathname] = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [pathname, navigationType]);

  return (
    <div className='min-h-[calc(100dvh/var(--app-zoom,1))] flex flex-col w-full items-center'>
      <ConfirmDialog />
      <RestrictedModePrompt />
      <ToastContainer position='top-center' />
      {/* do not show routes when config is empty */}
      {Object.keys(config).length === 0 ? (
        <GettingConfiguration />
      ) : (
        <Routes>
          <Route element={<SectionLayout />}>
            {SECTION_PAGES.map(({ path, title, guard, page }) => (
              <Route
                key={path}
                path={path}
                element={
                  <>
                    <PageHeader title={t(title)} />
                    {guarded(guard, page)}
                  </>
                }
              />
            ))}
          </Route>
          <Route element={<SubPageLayout />}>
            {SUB_PAGES.map(({ path, title, width, guard, page }) => (
              <Route
                key={path}
                path={path}
                // the Back header belongs to the page, so a sub-page that still asks for its password shows the prompt alone
                element={guarded(
                  guard,
                  <>
                    <SubPageHeader title={t(title)} width={width} />
                    {page}
                  </>,
                  <LockedSubPageNav />,
                )}
              />
            ))}
          </Route>
          <Route path='/' element={<Navigate to='/cocktails' />} />
        </Routes>
      )}
    </div>
  );
}

export default App;
