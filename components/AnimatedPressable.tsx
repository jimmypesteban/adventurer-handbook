import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { MotiPressable } from 'moti/interactions';
import { useTheme } from '../lib/theme';

export default function AnimatedPressable({
  onPress,
  disabled,
  style,
  children,
}: {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const glowColor = theme.secondary;
  const { flex, width, height, ...rest } = StyleSheet.flatten(style) || {};
  const hasSizing = flex !== undefined || width !== undefined || height !== undefined;
  const containerStyle = hasSizing ? { flex, width, height } : undefined;
  const innerStyle = hasSizing ? rest : style;
  return (
    <MotiPressable
      onPress={onPress}
      disabled={disabled}
      containerStyle={containerStyle}
      style={[innerStyle, { shadowColor: glowColor, shadowOffset: { width: 0, height: 0 } }]}
      animate={({ pressed, hovered }) => {
        'worklet';
        return {
          scale: pressed ? 0.96 : hovered ? 1.015 : 1,
          opacity: pressed ? 0.88 : 1,
          shadowOpacity: pressed ? 0.85 : hovered ? 0.35 : 0,
          shadowRadius: pressed ? 12 : hovered ? 6 : 0,
        };
      }}
      transition={{ type: 'timing', duration: 140 }}
    >
      {children}
    </MotiPressable>
  );
}
