import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VictoryRadar, VictoryGroup, VictoryArea, VictoryPolarAxis, VictoryLabel, VictoryTheme } from 'victory-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';

export interface SkillData {
  skill: string;     
  current: number;   
  target: number;    
}

const defaultData: SkillData[] = [
  { skill: 'Programming', current: 85, target: 95 },
  { skill: 'Analitik', current: 75, target: 90 },
  { skill: 'Soft Skill', current: 70, target: 75 },
  { skill: 'Kreativitas', current: 65, target: 80 },
  { skill: 'Komunikasi', current: 68, target: 70 },
  { skill: 'Kepemimpinan', current: 55, target: 65 }
];

export default function SkillRadarChart({ data = defaultData, targetLabel = 'Data Scientist' }: { data?: SkillData[], targetLabel?: string }) {
  const [selectedSkill, setSelectedSkill] = useState<SkillData | null>(null);

  const formatData = (key: 'current' | 'target') => {
    return data.map(d => ({ x: d.skill, y: d[key] }));
  };

  return (
    <Animated.View entering={FadeIn.duration(800)} className="items-center w-full bg-white rounded-card p-4 shadow-sm">
      <View className="mb-2 items-center">
        <Text className="font-heading text-lg text-text">Peta Keahlian</Text>
        <Text className="font-body text-xs text-text-muted mt-1">Ketuk diagram untuk detail gap</Text>
      </View>

      <View style={{ height: 320, width: '100%' }}>
        <VictoryRadar
          // VictoryRadar requires wrapping in VictoryGroup to layer multiple areas easily
          animate={{ duration: 800, easing: 'bounce' }}
          padding={40}
          domain={{ y: [0, 100] }}
          containerComponent={<View style={{flex: 1}}/>}
          theme={VictoryTheme.material}
        >
          <VictoryPolarAxis
            style={{
              axis: { stroke: 'transparent' },
              grid: { stroke: '#E2E8F4', strokeWidth: 1, strokeDasharray: '4,4' },
              tickLabels: { fill: '#7F8FA4', fontSize: 10, fontFamily: 'DMSans-Medium' }
            }}
          />
          <VictoryPolarAxis dependentAxis
            style={{
              axis: { stroke: 'transparent' },
              grid: { stroke: '#E2E8F4', strokeWidth: 1 },
              tickLabels: { fill: 'transparent' } // hide numeric ticks
            }}
            tickValues={[20, 40, 60, 80, 100]}
          />

          {/* Target Area */}
          <VictoryArea
            data={formatData('target')}
            style={{
              data: { fill: 'rgba(54, 209, 220, 0.1)', stroke: '#36D1DC', strokeWidth: 2, strokeDasharray: '5,5' }
            }}
            // @ts-ignore
            events={[{
              target: "data",
              eventHandlers: {
                onPress: (evt, props) => {
                  const skillName = props.datum.x;
                  const item = data.find(d => d.skill === skillName);
                  if (item) setSelectedSkill(item);
                  return [];
                }
              }
            }]}
          />

          {/* Current Area */}
          <VictoryArea
            data={formatData('current')}
            style={{
              data: { fill: 'rgba(91, 134, 229, 0.25)', stroke: '#5B86E5', strokeWidth: 2.5 }
            }}
            // @ts-ignore
            events={[{
              target: "data",
              eventHandlers: {
                onPress: (evt, props) => {
                  const skillName = props.datum.x;
                  const item = data.find(d => d.skill === skillName);
                  if (item) setSelectedSkill(item);
                  return [];
                }
              }
            }]}
          />
        </VictoryRadar>
      </View>

      {/* Custom Legend */}
      <View className="flex-row items-center justify-center mt-2 gap-4">
        <View className="flex-row items-center">
          <View className="w-3 h-3 bg-[#5B86E5] opacity-50 border border-[#5B86E5] mr-2" />
          <Text className="font-body text-xs text-text-light">Current Skill</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-3 h-3 border border-[#36D1DC] mr-2" style={{ borderStyle: 'dashed' }} />
          <Text className="font-body text-xs text-text-light">Target {targetLabel}</Text>
        </View>
      </View>

      {/* Detail Tooltip Popup */}
      {selectedSkill && (
        <Animated.View entering={SlideInDown.springify()} className="w-full mt-6 bg-background rounded-xl p-4 border border-border">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="font-heading text-primary">{selectedSkill.skill}</Text>
            <Text className="font-bodyBold text-emotion-cemas">Gap: {selectedSkill.target - selectedSkill.current}%</Text>
          </View>
          <View className="h-2 w-full bg-border rounded-full overflow-hidden mb-2 relative">
            {/* Target line indicator */}
            <View style={{ left: `${selectedSkill.target}%` }} className="absolute h-full w-0.5 bg-[#36D1DC] z-10" />
            <View style={{ width: `${selectedSkill.current}%` }} className="h-full bg-primary" />
          </View>
          <View className="flex-row justify-between">
            <Text className="font-body text-xs text-text">Saat Ini: {selectedSkill.current}%</Text>
            <Text className="font-body text-xs text-text-light">Target: {selectedSkill.target}%</Text>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}
