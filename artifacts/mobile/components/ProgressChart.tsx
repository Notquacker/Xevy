import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

interface DataPoint {
  date: string;
  value: number;
}

interface ProgressChartProps {
  data: DataPoint[];
  width: number;
  height?: number;
  accentColor: string;
  mutedColor: string;
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
}

export function ProgressChart({ data, width, height = 180, accentColor, mutedColor }: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <View style={[styles.empty, { width, height }]}>
        <Text style={[styles.emptyText, { color: mutedColor }]}>NO DATA YET</Text>
      </View>
    );
  }

  if (data.length === 1) {
    return (
      <View style={[styles.empty, { width, height }]}>
        <Text style={[styles.emptyText, { color: mutedColor }]}>
          {data[0].value}KG ON {formatShortDate(data[0].date)}
        </Text>
        <Text style={[styles.emptySubText, { color: mutedColor }]}>LOG MORE SESSIONS TO SEE TREND</Text>
      </View>
    );
  }

  const pad = { top: 16, right: 16, bottom: 28, left: 44 };
  const cw = width - pad.left - pad.right;
  const ch = height - pad.top - pad.bottom;

  const values = data.map(d => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const xOf = (i: number) => pad.left + (i / (data.length - 1)) * cw;
  const yOf = (v: number) => pad.top + ch - ((v - minVal) / range) * ch;

  const pathD = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(d.value).toFixed(1)}`).join(' ');

  const yLabels = [minVal, (minVal + maxVal) / 2, maxVal];

  return (
    <Svg width={width} height={height}>
      {/* Horizontal guide lines */}
      {yLabels.map((v, i) => (
        <Line
          key={`guide-${i}`}
          x1={pad.left}
          y1={yOf(v)}
          x2={pad.left + cw}
          y2={yOf(v)}
          stroke={mutedColor}
          strokeWidth={0.5}
          strokeDasharray="4 4"
          opacity={0.4}
        />
      ))}

      {/* Y axis labels */}
      {yLabels.map((v, i) => (
        <SvgText
          key={`ylabel-${i}`}
          x={pad.left - 6}
          y={yOf(v) + 4}
          textAnchor="end"
          fontSize={9}
          fill={mutedColor}
          fontFamily="JetBrainsMono_400Regular"
        >
          {Math.round(v)}
        </SvgText>
      ))}

      {/* Chart line */}
      <Path d={pathD} stroke={accentColor} strokeWidth={2} fill="none" strokeLinecap="square" />

      {/* Data points */}
      {data.map((d, i) => (
        <Circle key={`pt-${i}`} cx={xOf(i)} cy={yOf(d.value)} r={3} fill={accentColor} />
      ))}

      {/* X labels: first and last */}
      <SvgText x={xOf(0)} y={height - 6} textAnchor="middle" fontSize={8} fill={mutedColor} fontFamily="JetBrainsMono_400Regular">
        {formatShortDate(data[0].date)}
      </SvgText>
      {data.length > 2 && (
        <SvgText x={xOf(Math.floor(data.length / 2))} y={height - 6} textAnchor="middle" fontSize={8} fill={mutedColor} fontFamily="JetBrainsMono_400Regular">
          {formatShortDate(data[Math.floor(data.length / 2)].date)}
        </SvgText>
      )}
      <SvgText x={xOf(data.length - 1)} y={height - 6} textAnchor="middle" fontSize={8} fill={mutedColor} fontFamily="JetBrainsMono_400Regular">
        {formatShortDate(data[data.length - 1].date)}
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'JetBrainsMono_400Regular',
    letterSpacing: 1,
  },
  emptySubText: {
    fontSize: 10,
    fontFamily: 'JetBrainsMono_400Regular',
    letterSpacing: 0.5,
    opacity: 0.6,
  },
});
