import { useMemo, useSyncExternalStore } from 'react';
import {
  detectInstallEnvironment,
  getInstallMode,
  installPromptStore,
  isStandaloneDisplay,
} from './installPrompt';

export function usePwaInstall(store = installPromptStore) {
  const { canPrompt, installed } = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const environment = useMemo(
    () => detectInstallEnvironment(window.navigator.userAgent, window.navigator.maxTouchPoints),
    []
  );
  const standalone = useMemo(() => isStandaloneDisplay(window), []);

  return {
    mode: getInstallMode({ canPrompt, installed, standalone, environment }),
    environment,
    promptInstall: store.prompt,
  };
}
