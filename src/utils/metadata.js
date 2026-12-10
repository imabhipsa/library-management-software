import { getSystemInfo } from './systemInfo'
import { auth } from '../config/firebase'

export const createMetadata = (additionalData = {}) => {
  const systemInfo = getSystemInfo()
  const currentUser = auth.currentUser

  return {
    createdAt: new Date().toISOString(),
    createdBy: currentUser?.uid || 'anonymous',
    systemInfo: {
      device: {
        browser: systemInfo.browser,
        os: systemInfo.os,
        userAgent: systemInfo.userAgent,
      },
      timezone: systemInfo.timezone,
    },
    ...additionalData
  }
}

export const updateMetadata = (additionalData = {}) => {
  const systemInfo = getSystemInfo()
  const currentUser = auth.currentUser

  return {
    updatedAt: new Date().toISOString(),
    updatedBy: currentUser?.uid || 'anonymous',
    lastModifiedFrom: {
      device: {
        browser: systemInfo.browser,
        os: systemInfo.os,
        userAgent: systemInfo.userAgent,
      },
      timezone: systemInfo.timezone,
    },
    ...additionalData
  }
} 