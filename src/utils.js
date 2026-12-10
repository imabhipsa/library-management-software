export const getMetadata = () => {
  return {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    browser: navigator.userAgent, // Get browser information
  };
}; 