import type { Decorator } from '@storybook/react-vite';
import { type AxiosAdapter, AxiosError } from 'axios';
import { type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { MemoryRouter } from 'react-router';
import { axiosInstance } from '../src/api/common';
import { AuthProvider } from '../src/providers/AuthProvider';
import { ConfigProvider } from '../src/providers/ConfigProvider';
import { CustomColorProvider } from '../src/providers/CustomColorProvider';
import { RestartWaitProvider } from '../src/providers/RestartWaitProvider';
import { RestrictedModeProvider } from '../src/providers/RestrictedModeProvider';
import { VirtualKeyboardProvider } from '../src/providers/VirtualKeyboardProvider';
import { WaiterProvider } from '../src/providers/WaiterProvider';
import type { DefinedConfigData, IssueData } from '../src/types/models';
import { bottles } from './fixtures/bottles';
import { cocktails } from './fixtures/cocktails';
import { aboutInfo, blacklist, config } from './fixtures/config';
import { ingredients } from './fixtures/ingredients';

/**
 * Responses of the mocked backend, keyed by the path below the API root. A value answers a GET with itself.
 * A function answers every method with its result, for endpoints that change what they return.
 */
export type ApiResponses = Record<string, unknown>;

const noIssue = { has_issue: false, ignored: false, message: '' };
const issues: IssueData = { deprecated: noIssue, internet: noIssue, config: noIssue, payment: noIssue };

const DEFAULT_RESPONSES: ApiResponses = {
  '/options': config,
  '/options/issues': issues,
  '/blacklist': blacklist,
  '/info': aboutInfo,
  '/cocktails': cocktails,
  '/ingredients': ingredients,
  '/bottles': bottles,
};

const fixtureAdapter =
  (responses: ApiResponses): AxiosAdapter =>
  async (request) => {
    const path = request.url ?? '';
    const response = responses[path];
    if (!(path in responses) || (request.method !== 'get' && typeof response !== 'function')) {
      throw new AxiosError(`No fixture for ${request.method} ${path}`, AxiosError.ERR_BAD_REQUEST, request);
    }
    const data = typeof response === 'function' ? response() : response;
    // pages sort and patch what they fetched, the fixtures must not carry that into the next story
    return { data: structuredClone(data), status: 200, statusText: 'OK', headers: {}, config: request };
  };

interface AppProps {
  route: string;
  mode: string;
  responses: ApiResponses;
  children: ReactNode;
}

const App = ({ route, mode, responses, children }: AppProps) => {
  // Runs in the state initializer because it has to happen before ConfigProvider mounts:
  // the provider reads the Mode from localStorage for its first render and fetches the config right after.
  const [queryClient] = useState(() => {
    localStorage.clear();
    localStorage.setItem('MODE', mode);
    axiosInstance.defaults.adapter = fixtureAdapter(responses);
    return new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  return (
    <QueryClientProvider client={queryClient}>
      <RestartWaitProvider>
        <MemoryRouter initialEntries={[route]}>
          <ConfigProvider>
            <CustomColorProvider>
              <RestrictedModeProvider>
                <WaiterProvider>
                  <AuthProvider>
                    <VirtualKeyboardProvider>{children}</VirtualKeyboardProvider>
                  </AuthProvider>
                </WaiterProvider>
              </RestrictedModeProvider>
            </CustomColorProvider>
          </ConfigProvider>
        </MemoryRouter>
      </RestartWaitProvider>
    </QueryClientProvider>
  );
};

export interface AppOptions {
  route?: string;
  config?: Partial<DefinedConfigData>;
  responses?: ApiResponses;
}

/**
 * Renders a story inside the provider tree of `main.tsx`, on top of a backend that answers from fixtures.
 *
 * The toolbar theme and mode reach the page the way they do in the app: the theme as `MAKER_THEME`
 * of the fetched config, the mode as the stored browser preference. ConfigProvider applies both.
 */
export const withApp =
  ({ route = '/', config: configOverrides, responses }: AppOptions = {}): Decorator =>
  (Story, { globals }) => {
    const { theme, mode } = globals;
    return (
      <App
        key={`${theme}-${mode}`}
        route={route}
        mode={mode}
        responses={{
          ...DEFAULT_RESPONSES,
          ...responses,
          '/options': { ...config, ...configOverrides, MAKER_THEME: theme },
        }}
      >
        <Story />
      </App>
    );
  };

/**
 * Annotations for a story of the whole `App` at one viewport: `{ ...appStory('phone', { route }), play }`.
 * Use it where the stories of a file differ in route, config or responses. Each story then brings its own app,
 * because a story decorator would nest a second router inside one set on the meta.
 */
export const appStory = (
  viewport: string,
  options: AppOptions,
): { globals: Record<string, unknown>; decorators: Decorator[] } => ({
  globals: { viewport: { value: viewport, isRotated: false } },
  decorators: [withApp(options)],
});
