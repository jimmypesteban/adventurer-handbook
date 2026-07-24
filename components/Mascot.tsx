import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Theme } from '../lib/theme';
import { getAccessory } from '../lib/shopData';

export default function Mascot({
  theme,
  accessoryId,
  size = 96,
}: {
  theme: Theme;
  accessoryId?: string | null;
  size?: number;
}) {
  const accessory = getAccessory(accessoryId ?? null);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx="26" cy="22" r="12" fill={theme.tertiary} />
        <Circle cx="74" cy="22" r="12" fill={theme.tertiary} />
        <Circle cx="50" cy="52" r="38" fill={theme.primary} />
        <Circle cx="36" cy="48" r="6" fill={theme.bg} />
        <Circle cx="64" cy="48" r="6" fill={theme.bg} />
        <Circle cx="36" cy="48" r="3" fill={theme.fg} />
        <Circle cx="64" cy="48" r="3" fill={theme.fg} />
        <Circle cx="50" cy="58" r="5" fill={theme.secondary} />
        <Path d="M38 68 Q50 78 62 68" stroke={theme.fg} strokeWidth={3} fill="none" strokeLinecap="round" />
      </Svg>
      {accessory && (
        <Text style={{ position: 'absolute', top: -size * 0.05, fontSize: size * 0.32 }}>{accessory.emoji}</Text>
      )}
    </View>
  );
}
