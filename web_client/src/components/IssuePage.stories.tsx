import type { Meta, StoryObj } from '@storybook/react-vite';
import { appStory } from '../../.storybook/withApp';
import App from '../App';
import type { IssueData } from '../types/models';

const noIssue = { has_issue: false, ignored: false, message: '' };
const issues: IssueData = {
  deprecated: noIssue,
  internet: { has_issue: true, ignored: false, message: '' },
  config: { has_issue: true, ignored: false, message: 'PUMP_CONFIG: pin 99 is not a valid pin' },
  payment: noIssue,
};

const meta = {
  title: 'Pages/Issues',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string, data: IssueData) =>
  appStory(viewport, { route: '/issues', responses: { '/options/issues': data } });

export const Phone: Story = page('phone', issues);

export const Tablet: Story = page('tablet', issues);

export const NoIssues: Story = page('phone', { ...issues, internet: noIssue, config: noIssue });
