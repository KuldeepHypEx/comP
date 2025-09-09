import { configurator } from 'app-components/utils/core/logger';
import 'src/utils/interfaces/assert';

import axios from 'axios';
import { setAutoFreeze } from 'immer';

import { trackerInterface } from 'app-components/utils/core';
import { httpClientInterfaceInit } from 'app-components/utils/core/interfaces/httpClientInterface';

setAutoFreeze(false);

if (process.env.SLOG_LEVEL) {
  configurator.setFeatureFlagLoggingLevel(configurator.LogLevelsEnum[process.env.SLOG_LEVEL]);
}

jest.spyOn(trackerInterface, 'timeEvent').mockImplementation(() => {});

beforeAll(() => {
  trackerInterface.trackerInterfaceInit({
    trackEventTTI: jest.fn(),
    timeEvent: jest.fn(),
  });
  httpClientInterfaceInit({
    getServiceUrl: () => 'http://localhost/service',
    async send(method, url, data, params, properties) {
      return axios.request({
        method,
        url,
        data,
        params,
        ...properties,
      });
    },
  });
});
