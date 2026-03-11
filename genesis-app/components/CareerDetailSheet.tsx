import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import {
  Briefcase,
  TrendingUp,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Play,
} from 'lucide-react-native';

export interface CareerDetailSheetProps {
  career?: {
    id: string;
    title: string;
    icon: string;
    field: string;
    matchPercent: number;
    salary: string;
    demandGrowth: number;
    requiredSkills: string[];
    currentGapSkills: string[];
    shortDescription: string;
    roadmapSteps: { title: string; duration: string; done: boolean }[];
  };
  isVisible: boolean;
  onClose: () => void;
  sheetRef: React.RefObject<BottomSheetModal>;
}

export default function CareerDetailSheet({
  career,
  isVisible,
  onClose,
  sheetRef,
}: CareerDetailSheetProps) {
  // variables
  const snapPoints = useMemo(() => ['40%', '90%'], []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.5}
      />
    ),
    []
  );

  if (!career) return null;

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      onDismiss={onClose}
      enablePanDownToClose
      animationConfigs={{ damping: 25, stiffness: 200 }}
      backgroundStyle={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
      handleIndicatorStyle={{ backgroundColor: '#E2E8F4', width: 40 }}
    >
      <BottomSheetScrollView contentContainerStyle={{ padding: 24 }}>
        {/* Header Section */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)} className="items-center mb-6">
          <Text className="text-5xl mb-3">{career.icon}</Text>
          <Text className="font-heading text-2xl text-text text-center">{career.title}</Text>
          <View className="flex-row items-center mt-2">
            <Text className="font-body text-text-muted">{career.field}</Text>
            <View className="w-1 h-1 bg-border rounded-full mx-2" />
            <Text className="font-bodyBold text-emotion-stabil">{career.matchPercent}% Match</Text>
          </View>
        </Animated.View>

        {/* Chips */}
        <Animated.View entering={FadeInDown.duration(400).delay(150)} className="flex-row flex-wrap gap-2 mb-6 justify-center">
          <View className="flex-row items-center bg-background px-3 py-1.5 rounded-full">
            <Briefcase size={14} color="#7F8FA4" />
            <Text className="ml-1.5 font-bodyMedium text-text text-xs">{career.salary}</Text>
          </View>
          <View className="flex-row items-center bg-emotion-stabil/20 px-3 py-1.5 rounded-full">
            <TrendingUp size={14} color="#81C784" />
            <Text className="ml-1.5 font-bodyMedium text-emotion-stabil text-xs">+{career.demandGrowth}% per tahun</Text>
          </View>
          <View className="flex-row items-center bg-background px-3 py-1.5 rounded-full">
            <MapPin size={14} color="#7F8FA4" />
            <Text className="ml-1.5 font-bodyMedium text-text text-xs">Remote / Hybrid</Text>
          </View>
        </Animated.View>

        <Text className="font-body text-text leading-relaxed mb-8">{career.shortDescription}</Text>

        {/* Skills */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)} className="mb-6">
          <Text className="font-heading text-lg text-text mb-3">Skill Kamu Saat Ini</Text>
          <View className="flex-row flex-wrap gap-2">
            {career.requiredSkills.map((s, i) => (
              <View key={i} className="flex-row items-center bg-emotion-stabil/15 border border-emotion-stabil/30 px-3 py-1.5 rounded-full">
                <CheckCircle2 size={14} color="#81C784" />
                <Text className="ml-1.5 font-bodyMedium text-emotion-stabil text-sm">{s}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(250)} className="mb-8">
          <Text className="font-heading text-lg text-text mb-3">Skill yang Perlu Dikembangkan</Text>
          <View className="flex-row flex-wrap gap-2">
            {career.currentGapSkills.map((s, i) => (
              <View key={i} className="flex-row items-center bg-emotion-cemas/15 border border-emotion-cemas/30 px-3 py-1.5 rounded-full">
                <AlertCircle size={14} color="#FFB74D" />
                <Text className="ml-1.5 font-bodyMedium text-emotion-cemas text-sm">{s}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Preview Roadmap */}
        <Animated.View entering={FadeInDown.duration(400).delay(300)} className="mb-8 p-4 bg-background rounded-card">
          <Text className="font-heading text-lg text-text mb-4">Preview Roadmap</Text>
          {career.roadmapSteps.slice(0, 3).map((step, idx) => (
            <View key={idx} className="flex-row items-start mb-4">
              <View className="items-center mr-3 mt-1">
                <View className={`w-3 h-3 rounded-full ${step.done ? 'bg-primary' : 'bg-border'}`} />
                {idx !== 2 && <View className="w-[1.5px] h-6 bg-border mt-1" />}
              </View>
              <View>
                <Text className={`font-bodyBold ${step.done ? 'text-text' : 'text-text-muted'}`}>{step.title}</Text>
                <Text className="font-body text-xs text-text-light">{step.duration}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* CTA */}
        <Animated.View entering={FadeInDown.duration(400).delay(350)}>
          <Pressable className="bg-primary flex-row items-center justify-center p-4 rounded-btn active:opacity-80 transition-opacity">
            <Play size={18} color="white" fill="white" />
            <Text className="text-white font-bodyBold ml-2">Mulai Perjalanan Karier Ini</Text>
          </Pressable>
        </Animated.View>

      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
