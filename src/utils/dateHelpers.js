export const getCurrentYear = () => {
  return new Date().getFullYear();
};

export const formatEmergencyId = (id) => {
  const year = getCurrentYear();
  // Replace year in ID if it exists
  return id.replace(/EMG-\d{4}/, `EMG-${year}`);
};

export const getYearSuffix = () => {
  const year = getCurrentYear();
  return `© ${year} XMonitor. All rights reserved.`;
};
