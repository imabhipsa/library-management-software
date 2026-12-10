export const getSystemInfo = () => {
  const userAgent = window.navigator.userAgent
  const platform = window.navigator.platform
  const browserInfo = {
    chrome: /chrome/i.test(userAgent),
    safari: /safari/i.test(userAgent),
    firefox: /firefox/i.test(userAgent),
    opera: /opera/i.test(userAgent),
    ie: /msie/i.test(userAgent),
    edge: /edge/i.test(userAgent),
    android: /android/i.test(userAgent),
    ios: /iphone|ipad|ipod/i.test(userAgent),
  }

  const browser = Object.keys(browserInfo).find(key => browserInfo[key]) || 'unknown'
  
  return {
    browser,
    os: platform,
    userAgent,
    timestamp: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }
} 