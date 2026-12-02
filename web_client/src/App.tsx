import { useEffect, useLayoutEffect } from 'react';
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
import { SectionLayout, SubPageLayout } from './components/layout/ShellLayout.tsx';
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
  // the window is the scroller and outlives the route: a new page starts at the top, browser back keeps its restored position
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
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
            <Route
              path='cocktails'
              element={
                <>
                  <PageHeader title={t('header.cocktails')} />
                  <MakerPasswordProtected tabNumber={Tabs.Maker}>
                    <CocktailList />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='manage/ingredients'
              element={
                <>
                  <PageHeader title={t('header.ingredients')} />
                  <MakerPasswordProtected tabNumber={Tabs.Ingredients}>
                    <IngredientList />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='manage/recipes'
              element={
                <>
                  <PageHeader title={t('header.recipes')} />
                  <MakerPasswordProtected tabNumber={Tabs.Recipes}>
                    <RecipeList />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='manage/bottles'
              element={
                <>
                  <PageHeader title={t('header.bottles')} />
                  <MakerPasswordProtected tabNumber={Tabs.Bottles}>
                    <BottleList />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='options'
              element={
                <>
                  <PageHeader title={t('header.options')} />
                  <MasterPasswordProtected>
                    <OptionWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='issues'
              element={
                <>
                  <PageHeader title={t('issues.systemIssues')} />
                  <IssuePage />
                </>
              }
            />
          </Route>
          <Route element={<SubPageLayout />}>
            <Route
              path='manage/recipes/calculation'
              element={
                <>
                  <SubPageHeader title={t('recipeCalculation.title')} width='medium' />
                  <MakerPasswordProtected tabNumber={Tabs.Recipes}>
                    <RecipeCalculator />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='manage/bottles/available'
              element={
                <>
                  <SubPageHeader title={t('bottles.availableTitle')} width='medium' />
                  <MakerPasswordProtected tabNumber={Tabs.Bottles}>
                    <AvailableBottles />
                  </MakerPasswordProtected>
                </>
              }
            />
            <Route
              path='options/configuration'
              element={
                <>
                  <SubPageHeader title={t('options.configuration')} width='medium' />
                  <MasterPasswordProtected>
                    <ConfigWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/data'
              element={
                <>
                  <SubPageHeader title={t('options.data')} width='medium' />
                  <MasterPasswordProtected>
                    <DataWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/events'
              element={
                <>
                  <SubPageHeader title={t('options.events')} width='narrow' />
                  <MasterPasswordProtected>
                    <EventWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/logs'
              element={
                <>
                  <SubPageHeader title={t('options.logs')} width='medium' />
                  <MasterPasswordProtected>
                    <LogWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/news'
              element={
                <>
                  <SubPageHeader title={t('options.news')} width='narrow' />
                  <MasterPasswordProtected>
                    <NewsWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/wifi'
              element={
                <>
                  <SubPageHeader title={t('options.wifi')} width='narrow' />
                  <MasterPasswordProtected>
                    <WifiManager />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/ap'
              element={
                <>
                  <SubPageHeader title={t('options.accessPoint')} width='narrow' />
                  <MasterPasswordProtected>
                    <AccessPointManager />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/addons'
              element={
                <>
                  <SubPageHeader title={t('options.addons')} width='medium' />
                  <MasterPasswordProtected>
                    <AddonManager />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/calibration'
              element={
                <>
                  <SubPageHeader title={t('options.calibration')} width='narrow' />
                  <MasterPasswordProtected>
                    <CalibrationWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/scale-calibration'
              element={
                <>
                  <SubPageHeader title={t('options.scaleCalibration')} width='narrow' />
                  <MasterPasswordProtected>
                    <ScaleCalibrationWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/time'
              element={
                <>
                  <SubPageHeader title={t('options.adjustTime')} width='narrow' />
                  <MasterPasswordProtected>
                    <TimeManager />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/resources'
              element={
                <>
                  <SubPageHeader title={t('options.systemResourceUsage')} width='medium' />
                  <MasterPasswordProtected>
                    <ResourceWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/sumup'
              element={
                <>
                  <SubPageHeader title={t('options.sumup')} width='narrow' />
                  <MasterPasswordProtected>
                    <SumupManager />
                  </MasterPasswordProtected>
                </>
              }
            />
            <Route
              path='options/waiters'
              element={
                <>
                  <SubPageHeader title={t('options.waiters')} width='medium' />
                  <MasterPasswordProtected>
                    <WaiterWindow />
                  </MasterPasswordProtected>
                </>
              }
            />
          </Route>
          <Route path='/' element={<Navigate to='/cocktails' />} />
        </Routes>
      )}
    </div>
  );
}

export default App;
