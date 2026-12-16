export const isDemoPagesEnabled = (): boolean => {
  return process.env.DEMO_PAGES_ENABLE === "true";
};
