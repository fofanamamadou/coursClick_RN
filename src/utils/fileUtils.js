export const getFileName = (uri) => {
  if (!uri) return "";
  return uri.split('/').pop();
};