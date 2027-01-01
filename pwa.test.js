import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INSTALL_PLATFORMS,
  detectPlatform,
  getDefaultInstallTab,
  isStandaloneDisplay,
  getInstallActionState,
  getPlatformSteps,
} from './public/pwa-install.js';

test('detectPlatform accurately identifies iOS, iPadOS, Android, Windows, and macOS', () => {
  assert.equal(
    detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'),
    'ios'
  );
  assert.equal(
    detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 5),
    'ios'
  );
  assert.equal(
    detectPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0'),
    'android'
  );
  assert.equal(
    detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0', 'Win32', 0),
    'windows'
  );
  assert.equal(
    detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)', 'MacIntel', 0),
    'macos'
  );
});

test('isStandaloneDisplay detects standalone mode and iOS navigator.standalone', () => {
  assert.equal(isStandaloneDisplay(() => ({ matches: false }), true), true);
  assert.equal(
    isStandaloneDisplay((q) => ({ matches: q === '(display-mode: standalone)' }), false),
    true
  );
  assert.equal(
    isStandaloneDisplay((q) => ({ matches: q === '(display-mode: window-controls-overlay)' }), false),
    true
  );
  assert.equal(isStandaloneDisplay(() => ({ matches: false }), false), false);
});

test('getInstallActionState suppresses button when installed and routes native vs guide modes', () => {
  assert.deepEqual(
    getInstallActionState({ platform: 'windows', isInstalled: true, hasDeferredPrompt: true }),
    { visible: false, mode: 'installed', buttonLabel: 'دابەزێنراوە' }
  );
  assert.deepEqual(
    getInstallActionState({ platform: 'android', isInstalled: false, hasDeferredPrompt: true }),
    { visible: true, mode: 'native-prompt', buttonLabel: 'دابەزاندنی ئەپ' }
  );
  assert.deepEqual(
    getInstallActionState({ platform: 'ios', isInstalled: false, hasDeferredPrompt: false }),
    { visible: true, mode: 'ios-guide', buttonLabel: 'دابەزاندنی ئەپ' }
  );
  assert.deepEqual(
    getInstallActionState({ platform: 'windows', isInstalled: false, hasDeferredPrompt: false }),
    { visible: true, mode: 'manual-guide', buttonLabel: 'دابەزاندنی ئەپ' }
  );
});

test('all three requested platforms (Android, iOS, Windows) have tabs and 3 Kurdish steps', () => {
  assert.deepEqual(
    INSTALL_PLATFORMS.map((p) => p.id),
    ['android', 'ios', 'windows']
  );
  assert.equal(getDefaultInstallTab('ios'), 'ios');
  assert.equal(getDefaultInstallTab('android'), 'android');
  assert.equal(getDefaultInstallTab('windows'), 'windows');

  for (const id of ['android', 'ios', 'windows']) {
    const guide = getPlatformSteps(id);
    assert.ok(guide.title.length > 5);
    assert.equal(guide.steps.length, 3);
  }
});
