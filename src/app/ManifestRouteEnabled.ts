"use server";

export const isManifestRouteEnabled = async (): Promise<boolean> => {
  return process.env.MANIFEST_ROUTE_FORCE_ENABLE === "true";
};