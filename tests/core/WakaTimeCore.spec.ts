import chai from 'chai';
import browser from 'webextension-polyfill';
import WakaTimeCore from '../../src/core/WakaTimeCore';
import { Settings } from '../../src/utils/settings';

jest.mock('webextension-polyfill', () => ({
  __esModule: true,
  default: {
    runtime: { getManifest: () => ({ version: 'test-version' }) },
    tabs: { sendMessage: jest.fn() },
  },
}));

const expect = chai.expect;

const sendMessage = browser.tabs.sendMessage as jest.Mock;

const settings = {
  customProjectNames: [{ projectName: 'Project B', url: 'example\\.com' }],
  loggingType: 'domain',
} as Settings;

const tab = { id: 1 } as browser.Tabs.Tab;

describe('WakaTimeCore.buildHeartbeat', function () {
  it('should use the last project and branch for sites without a custom project name', async function () {
    sendMessage.mockResolvedValue({});

    const heartbeat = await WakaTimeCore.buildHeartbeat(
      'https://other.org/page',
      settings,
      tab,
      false,
    );

    expect(heartbeat?.project).to.equal('<<LAST_PROJECT>>');
    expect(heartbeat?.branch).to.equal('<<LAST_BRANCH>>');
  });

  it('should not use the last branch for sites with a custom project name', async function () {
    sendMessage.mockResolvedValue({});

    const heartbeat = await WakaTimeCore.buildHeartbeat(
      'https://www.example.com/page',
      settings,
      tab,
      false,
    );

    expect(heartbeat?.project).to.equal('Project B');
    expect(heartbeat?.branch).to.equal('example.com');
  });

  it('should keep the branch detected on the page for sites with a custom project name', async function () {
    sendMessage.mockResolvedValue({ heartbeat: { branch: 'main' } });

    const heartbeat = await WakaTimeCore.buildHeartbeat(
      'https://www.example.com/page',
      settings,
      tab,
      false,
    );

    expect(heartbeat?.project).to.equal('Project B');
    expect(heartbeat?.branch).to.equal('main');
  });
});
