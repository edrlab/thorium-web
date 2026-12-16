import { ThSettingsRangePrefRequired, ThSettingsRangeVariant } from "../models";

// Presets of a slider with presets must be reachable with its range and step
export const validateRangePresets = (pref: ThSettingsRangePrefRequired, context: string): void => {
  if (pref.variant !== ThSettingsRangeVariant.sliderWithPresets || !pref.presets?.length) return;
  const [min, max] = [Math.min(...pref.range), Math.max(...pref.range)];
  const step = pref.step;
  const tolerance = step * 1e-9;
  const invalid = pref.presets.filter(p => {
    if (p < min || p > max) return true;
    const offset = (p - min) / step;
    return Math.abs(offset - Math.round(offset)) > tolerance;
  });
  if (invalid.length > 0) {
    console.warn(
      `${ context }: presets [${ invalid.join(", ") }] are not reachable with range=[${ min }, ${ max }] and step=${ step }.`
    );
  }
};
