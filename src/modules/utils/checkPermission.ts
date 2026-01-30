const getAccessCode = (obj: Record<string, number>, value: string): number => {
  const checkAccess = Object.keys(obj).find((key) => key === value);
  return (checkAccess && obj[checkAccess]) || 0;
};

export default getAccessCode;
