import Svg, { Circle, Path } from 'react-native-svg';

export type IllustrationId =
  | 'cat-sitting'
  | 'cat-eating-fish'
  | 'cat-happy'
  | 'sun-in-sky'
  | 'sun-bright'
  | 'moon-at-night'
  | 'moon-beautiful'
  | 'park-nice-day'
  | 'family-walking'
  | 'park-flowers'
  | 'family-happy'
  | 'dog-hungry'
  | 'dog-wants-food'
  | 'mom-gives-fish'
  | 'dog-eating-fish';

const STROKE_WIDTH = 3;

function shape(color: string) {
  return { stroke: color, strokeWidth: STROKE_WIDTH, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
}

function CatFace({ color, mouth = 'M44 60 Q50 64 56 60' }: { color: string; mouth?: string }) {
  const s = shape(color);
  return (
    <>
      <Path d="M30 38 L36 20 L44 36 Z" {...s} />
      <Path d="M56 36 L64 20 L70 38 Z" {...s} />
      <Circle cx="50" cy="52" r="20" {...s} />
      <Circle cx="43" cy="50" r="2" fill={color} />
      <Circle cx="57" cy="50" r="2" fill={color} />
      <Path d={mouth} {...s} />
      <Path d="M18 54 L34 51" {...s} />
      <Path d="M18 61 L34 58" {...s} />
      <Path d="M82 54 L66 51" {...s} />
      <Path d="M82 61 L66 58" {...s} />
    </>
  );
}

function Fish({ color, x = 50, y = 50, scale = 1 }: { color: string; x?: number; y?: number; scale?: number }) {
  const s = shape(color);
  return (
    <Path
      d={`M${x - 18 * scale} ${y} Q${x - 5 * scale} ${y - 14 * scale} ${x + 15 * scale} ${y} Q${x - 5 * scale} ${y + 14 * scale} ${x - 18 * scale} ${y} Z
          M${x + 15 * scale} ${y} L${x + 26 * scale} ${y - 8 * scale} L${x + 22 * scale} ${y} L${x + 26 * scale} ${y + 8 * scale} Z`}
      {...s}
    />
  );
}

function Sun({ color, bright = false }: { color: string; bright?: boolean }) {
  const s = shape(color);
  const rays = bright ? 10 : 8;
  return (
    <>
      <Circle cx="50" cy="50" r="16" {...s} />
      {Array.from({ length: rays }).map((_, i) => {
        const angle = (i / rays) * Math.PI * 2;
        const r1 = 22;
        const r2 = bright ? 34 : 30;
        return (
          <Path
            key={i}
            d={`M${50 + Math.cos(angle) * r1} ${50 + Math.sin(angle) * r1} L${50 + Math.cos(angle) * r2} ${50 + Math.sin(angle) * r2}`}
            {...s}
          />
        );
      })}
    </>
  );
}

function Moon({ color, withStars = false }: { color: string; withStars?: boolean }) {
  const s = shape(color);
  return (
    <>
      <Path d="M60 25 A25 25 0 1 0 60 75 A20 20 0 1 1 60 25 Z" {...s} />
      {withStars && (
        <>
          <Path d="M25 30 L27 35 L32 37 L27 39 L25 44 L23 39 L18 37 L23 35 Z" fill={color} />
          <Path d="M30 60 L31 63 L34 64 L31 65 L30 68 L29 65 L26 64 L29 63 Z" fill={color} />
        </>
      )}
    </>
  );
}

function Cloud({ color }: { color: string }) {
  const s = shape(color);
  return <Path d="M28 62 Q22 62 22 55 Q22 48 30 48 Q31 40 40 40 Q49 40 51 48 Q60 48 60 56 Q60 62 53 62 Z" {...s} />;
}

function Tree({ color, x = 50 }: { color: string; x?: number }) {
  const s = shape(color);
  return (
    <>
      <Path d={`M${x} 55 L${x} 82`} {...s} />
      <Circle cx={x} cy="38" r="18" {...s} />
    </>
  );
}

function Flower({ color, x, y }: { color: string; x: number; y: number }) {
  const s = shape(color);
  return (
    <>
      <Path d={`M${x} ${y + 8} L${x} ${y + 24}`} {...s} />
      <Circle cx={x} cy={y} r="4" fill={color} />
      <Circle cx={x - 7} cy={y} r="5" {...s} />
      <Circle cx={x + 7} cy={y} r="5" {...s} />
      <Circle cx={x} cy={y - 7} r="5" {...s} />
      <Circle cx={x} cy={y + 7} r="5" {...s} />
    </>
  );
}

function StickPerson({ color, x, happy = false }: { color: string; x: number; happy?: boolean }) {
  const s = shape(color);
  return (
    <>
      <Circle cx={x} cy="42" r="8" {...s} />
      <Path d={`M${x} 50 L${x} 70`} {...s} />
      <Path d={`M${x} 56 L${x - 12} 65`} {...s} />
      <Path d={`M${x} 56 L${x + 12} 65`} {...s} />
      <Path d={`M${x} 70 L${x - 10} 84`} {...s} />
      <Path d={`M${x} 70 L${x + 10} 84`} {...s} />
      {happy && <Path d={`M${x - 3} 42 Q${x} 45 ${x + 3} 42`} {...s} />}
    </>
  );
}

function DogFace({ color, mouth = 'M42 60 Q50 66 58 60' }: { color: string; mouth?: string }) {
  const s = shape(color);
  return (
    <>
      <Path d="M28 40 Q22 24 34 30 Q38 34 36 42 Z" {...s} />
      <Path d="M72 40 Q78 24 66 30 Q62 34 64 42 Z" {...s} />
      <Circle cx="50" cy="52" r="20" {...s} />
      <Circle cx="43" cy="50" r="2" fill={color} />
      <Circle cx="57" cy="50" r="2" fill={color} />
      <Circle cx="50" cy="56" r="3" fill={color} />
      <Path d={mouth} {...s} />
    </>
  );
}

function Bowl({ color, withFish = false }: { color: string; withFish?: boolean }) {
  const s = shape(color);
  return (
    <>
      <Path d="M25 55 Q25 72 50 72 Q75 72 75 55 Z" {...s} />
      <Path d="M25 55 L75 55" {...s} />
      {withFish && <Fish color={color} x={50} y={48} scale={0.7} />}
    </>
  );
}

export default function StoryIllustration({ id, color, size = 120 }: { id: IllustrationId; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {(() => {
        switch (id) {
          case 'cat-sitting':
            return <CatFace color={color} />;
          case 'cat-eating-fish':
            return (
              <>
                <CatFace color={color} mouth="M42 60 Q50 64 58 60" />
                <Fish color={color} x={82} y={80} scale={0.5} />
              </>
            );
          case 'cat-happy':
            return <CatFace color={color} mouth="M42 58 Q50 68 58 58" />;
          case 'sun-in-sky':
            return <Sun color={color} />;
          case 'sun-bright':
            return <Sun color={color} bright />;
          case 'moon-at-night':
            return <Moon color={color} />;
          case 'moon-beautiful':
            return <Moon color={color} withStars />;
          case 'park-nice-day':
            return (
              <>
                <Sun color={color} bright={false} />
                <Cloud color={color} />
              </>
            );
          case 'family-walking':
            return (
              <>
                <Tree color={color} x={78} />
                <StickPerson color={color} x={30} />
                <StickPerson color={color} x={48} />
              </>
            );
          case 'park-flowers':
            return (
              <>
                <Flower color={color} x={30} y={55} />
                <Flower color={color} x={50} y={62} />
                <Flower color={color} x={70} y={55} />
              </>
            );
          case 'family-happy':
            return (
              <>
                <StickPerson color={color} x={35} happy />
                <StickPerson color={color} x={65} happy />
              </>
            );
          case 'dog-hungry':
            return <DogFace color={color} mouth="M42 62 Q50 58 58 62" />;
          case 'dog-wants-food':
            return (
              <>
                <DogFace color={color} mouth="M42 62 Q50 58 58 62" />
                <Bowl color={color} />
              </>
            );
          case 'mom-gives-fish':
            return (
              <>
                <StickPerson color={color} x={30} />
                <Bowl color={color} withFish />
              </>
            );
          case 'dog-eating-fish':
            return (
              <>
                <DogFace color={color} mouth="M42 60 Q50 64 58 60" />
                <Fish color={color} x={82} y={78} scale={0.5} />
              </>
            );
          default:
            return null;
        }
      })()}
    </Svg>
  );
}
