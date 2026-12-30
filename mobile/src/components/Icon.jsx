import Svg, { Circle, Path, Rect } from 'react-native-svg';

const shapes = {
  today: (color) => <><Circle cx="12" cy="12" r="8.5" /><Circle cx="12" cy="12" r="4" fill={color} stroke="none" /></>,
  path: (color) => <><Circle cx="6" cy="5.5" r="2.5" fill={color} stroke="none" /><Circle cx="6" cy="12" r="2.5" /><Circle cx="6" cy="18.5" r="2.5" /><Path d="M12 5.5h8M12 12h8M12 18.5h8" /></>,
  together: () => <><Circle cx="8.5" cy="12" r="6" /><Circle cx="15.5" cy="12" r="6" /></>,
  exam: () => <><Rect x="5" y="3.5" width="14" height="17" rx="2" /><Path d="M9 9h6M9 13h6M9 17h3" /></>,
  back: () => <Path d="M15 5l-7 7 7 7" />,
  down: () => <Path d="M6 9l6 6 6-6" />,
  up: () => <Path d="M6 15l6-6 6 6" />,
};

export function Icon({ name, color, size = 24 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {shapes[name](color)}
    </Svg>
  );
}
