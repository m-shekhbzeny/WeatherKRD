export const INSTALL_PLATFORMS = [
  { id: 'android', label: 'Android', badge: 'ئەندرۆید' },
  { id: 'ios', label: 'iOS', badge: 'ئایفۆن و ئایپاد' },
  { id: 'windows', label: 'Windows', badge: 'ویندۆز' },
];

export function detectPlatform(userAgent = '', platform = '', maxTouchPoints = 0) {
  const ua = String(userAgent || '').toLowerCase();
  const plat = String(platform || '').toLowerCase();

  if (/iphone|ipad|ipod/.test(ua)) {
    return 'ios';
  }
  // iPadOS 13+ reports Macintosh / MacIntel with multi-touch support
  if ((plat === 'macintel' || ua.includes('macintosh')) && Number(maxTouchPoints) > 1) {
    return 'ios';
  }
  if (/android/.test(ua)) {
    return 'android';
  }
  if (/windows|win32|win64|wow64/.test(ua) || plat.startsWith('win')) {
    return 'windows';
  }
  if (/mac os x|macintosh/.test(ua) || plat.startsWith('mac')) {
    return 'macos';
  }
  return 'other';
}

export function getDefaultInstallTab(detectedPlatform) {
  if (detectedPlatform === 'ios') return 'ios';
  if (detectedPlatform === 'android') return 'android';
  return 'windows';
}

export function isStandaloneDisplay(matchMediaFn, navigatorStandalone) {
  if (navigatorStandalone === true) return true;
  if (typeof matchMediaFn === 'function') {
    try {
      if (
        matchMediaFn('(display-mode: standalone)')?.matches ||
        matchMediaFn('(display-mode: window-controls-overlay)')?.matches
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function getInstallActionState({ platform, isInstalled, hasDeferredPrompt }) {
  if (isInstalled) {
    return {
      visible: false,
      mode: 'installed',
      buttonLabel: 'دابەزێنراوە',
    };
  }
  if (hasDeferredPrompt) {
    return {
      visible: true,
      mode: 'native-prompt',
      buttonLabel: 'دابەزاندنی ئەپ',
    };
  }
  if (platform === 'ios') {
    return {
      visible: true,
      mode: 'ios-guide',
      buttonLabel: 'دابەزاندنی ئەپ',
    };
  }
  return {
    visible: true,
    mode: 'manual-guide',
    buttonLabel: 'دابەزاندنی ئەپ',
  };
}

export function getPlatformSteps(tab) {
  const guides = {
    android: {
      title: 'دابەزاندن لەسەر Android',
      subtitle: 'بە شێوەی ئەپێکی سەربەخۆ لەسەر مۆبایلی ئەندرۆید کاردەکات',
      steps: [
        'ویبسایتەکە لە وێبگەڕی Google Chrome یان Edge بکەرەوە.',
        'دوگمەی «دابەزاندنی ڕاستەوخۆ» دابگرە، یان سێ خاڵەکەی سەرەوە (⋮) بکەرەوە.',
        'بژاردەی «Install app» یان «Add to Home screen» هەڵبژێرە و پەسەندی بکە.',
      ],
    },
    ios: {
      title: 'دابەزاندن لەسەر iPhone و iPad (iOS)',
      subtitle: 'لە ڕێگەی وێبگەڕی Safari دەکرێتە ئەپێکی تەواو لەسەر شاشەی سەرەکی',
      steps: [
        'ویبسایتەکە لە وێبگەڕی Safari بکەرەوە.',
        'دوگمەی هاوبەشکردن (Share) لە خوارەوەی شاشەکە دابگرە.',
        'بچۆ خوارەوە و «Add to Home Screen» پاشان «Add» دابگرە.',
      ],
    },
    windows: {
      title: 'دابەزاندن لەسەر کۆمپیوتەری Windows',
      subtitle: 'لەسەر Desktop و Start Menu وەک ئەپێکی سەربەخۆ دادەبەزێت',
      steps: [
        'ویبسایتەکە لە وێبگەڕی Google Chrome یان Microsoft Edge بکەرەوە.',
        'دوگمەی «دابەزاندنی ڕاستەوخۆ» یان ئایکۆنی دابەزاندن لە شریتی ناونیشان دابگرە.',
        'لە پەنجەرەی سەر شاشە دوگمەی «Install» دابگرە بۆ زیادکردن بۆ Desktop.',
      ],
    },
  };
  return guides[tab] || guides.windows;
}
