import { Platform } from 'react-native';
import * as colors from './colors';

export { colors };

// Port of FontFamily.Serif (FontFamily.Serif in Compose)
// Maps to a serif system font on both platforms.
export const SerifFont = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});
