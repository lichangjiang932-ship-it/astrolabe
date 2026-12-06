import { project, type AstrolabeTheme, type WheelGeometry } from '../theme';

/** Static wheel furniture; it is part of the SVG so exports match the screen. */
export function WheelPlate({ geometry, theme, outerRadius }: {
  geometry: WheelGeometry;
  theme: AstrolabeTheme;
  outerRadius: number;
}) {
  const { zodiacOuter, zodiacInner, ascendant, aspectClip } = geometry;
  if (!theme.rim) {
    return (
      <g aria-hidden="true" pointerEvents="none">
        <circle r={outerRadius} fill={theme.background} />
        {outerRadius > zodiacOuter ? <circle r={outerRadius - 2} fill="none" stroke={theme.ring} strokeWidth={0.5} strokeDasharray="1.5 1.5" opacity={0.6} /> : null}
      </g>
    );
  }

  return (
    <g aria-hidden="true" pointerEvents="none">
      <circle r={outerRadius} fill={theme.rim} />
      <circle r={zodiacOuter} fill={theme.background} />
      <circle r={zodiacOuter + 1} fill="none" stroke={theme.ring} strokeWidth=".32" />
      <circle r={outerRadius} fill="none" stroke={theme.ring} strokeWidth=".55" />
      <circle r={outerRadius - 1.55} fill="none" stroke={theme.tick} strokeWidth=".24" strokeDasharray=".65 2" opacity=".8" />
      <circle r={zodiacInner - 1.2} fill="none" stroke={theme.ring} strokeWidth=".28" opacity=".69" />
      <circle r={aspectClip} fill={theme.rim} fillOpacity=".22" stroke={theme.ring} strokeWidth=".4" />
      {Array.from({ length: 12 }, (_, index) => {
        const { x, y } = project(index * 30, outerRadius - 1.6, ascendant);
        return <circle key={index} cx={x} cy={y} r=".7" fill={theme.tick} />;
      })}
    </g>
  );
}
