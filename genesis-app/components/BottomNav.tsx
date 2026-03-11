import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming,
  withRepeat,
  withSequence
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, BookOpen, Briefcase, User, Plus } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

export default function BottomNav({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  
  return (
    <View 
      className="flex-row items-center border-t border-border bg-white"
      style={{ paddingBottom: insets.bottom, height: 64 + insets.bottom }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        // Skip the hidden FAB route from normal rendering if we use a dummy route for it
        // Or handle it specifically:
        const isCenter = index === 2;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        if (isCenter) {
          return <FabButton key={route.key} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            // Open Add Task Modal
          }} />;
        }

        return (
          <TabItem 
            key={route.key} 
            label={label as string} 
            isFocused={isFocused} 
            onPress={onPress} 
            routeName={route.name}
          />
        );
      })}
    </View>
  );
}

const TabItem = ({ label, isFocused, onPress, routeName }: { label: string, isFocused: boolean, onPress: () => void, routeName: string }) => {
  const scale = useSharedValue(1);
  const dotScale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.1 : 1, { damping: 12 });
    dotScale.value = withSpring(isFocused ? 1 : 0, { damping: 12 });
  }, [isFocused]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const animatedDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
    opacity: dotScale.value
  }));

  const color = isFocused ? '#5B86E5' : '#B0BEC5';
  
  // Badge logic dummy
  const hasBadge = routeName === 'jurnal';
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (hasBadge && !isFocused) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.2, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1, true
      );
    } else {
      pulse.value = withTiming(1);
    }
  }, [hasBadge, isFocused]);

  const animatedBadge = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }]
  }));

  const renderIcon = () => {
    switch(routeName) {
      case 'dashboard': return <Home size={24} color={color} strokeWidth={isFocused ? 2.5 : 2} />;
      case 'jurnal': return <BookOpen size={24} color={color} strokeWidth={isFocused ? 2.5 : 2} />;
      case 'karier': return <Briefcase size={24} color={color} strokeWidth={isFocused ? 2.5 : 2} />;
      case 'profil': return <User size={24} color={color} strokeWidth={isFocused ? 2.5 : 2} />;
      default: return <Home size={24} color={color} />;
    }
  };

  return (
    <Pressable onPress={onPress} className="flex-1 items-center justify-center pt-2">
      <Animated.View style={animatedIconStyle} className="relative">
        {renderIcon()}
        {hasBadge && !isFocused && (
          <Animated.View 
            style={animatedBadge} 
            className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emotion-lelah rounded-full border border-white" 
          />
        )}
      </Animated.View>
      <Text 
        className={`text-[11px] mt-1 ${isFocused ? 'text-primary font-bodyBold' : 'text-text-muted font-body'} `}
      >
        {label}
      </Text>
      <Animated.View 
        style={animatedDotStyle} 
        className="w-1 h-1 rounded-full bg-primary mt-1 absolute bottom-[-8px]" 
      />
    </Pressable>
  );
};

const FabButton = ({ onPress }: { onPress: () => void }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <View className="flex-[1.2] items-center justify-start -mt-6">
      <Pressable
        onPressIn={() => scale.value = withSpring(0.9)}
        onPressOut={() => scale.value = withSpring(1.08)}
        onPress={onPress}
      >
        <Animated.View 
          style={animatedStyle} 
          className="w-14 h-14 rounded-full bg-primary shadow-lg items-center justify-center border-4 border-white"
          // In a real app we'd use LinearGradient here from expo-linear-gradient
        >
          <Plus size={28} color="white" />
        </Animated.View>
      </Pressable>
    </View>
  );
}
