import { StyleSheet, View } from 'react-native';
import { Theme } from '../lib/theme';

const FOLD_SIZE = 18;

/** A journal page-fold accent: a dog-eared top-right corner plus a small wax-seal dot bottom-left. */
export default function OrnateCorners({ theme }: { theme: Theme }) {
  const styles = makeStyles(theme);
  return (
    <>
      <View style={styles.foldShadow} />
      <View style={styles.foldFace} />
      <View style={styles.seal} />
    </>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    foldShadow: {
      position: 'absolute',
      top: 1,
      right: -1,
      width: 0,
      height: 0,
      borderStyle: 'solid',
      borderTopWidth: 0,
      borderRightWidth: FOLD_SIZE + 2,
      borderBottomWidth: FOLD_SIZE + 2,
      borderLeftWidth: 0,
      borderTopColor: 'transparent',
      borderRightColor: 'rgba(0,0,0,0.22)',
      borderBottomColor: 'transparent',
      borderLeftColor: 'transparent',
    },
    foldFace: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: 0,
      height: 0,
      borderStyle: 'solid',
      borderTopWidth: 0,
      borderRightWidth: FOLD_SIZE,
      borderBottomWidth: FOLD_SIZE,
      borderLeftWidth: 0,
      borderTopColor: 'transparent',
      borderRightColor: theme.bg,
      borderBottomColor: 'transparent',
      borderLeftColor: 'transparent',
    },
    seal: {
      position: 'absolute',
      bottom: -4,
      left: -4,
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: theme.accent,
      opacity: 0.85,
    },
  });
}
