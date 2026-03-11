# React Native Performance Audit & Optimization Guide

This document presents the critical performance optimizations and refactoring steps for the GENESIS React Native application to solve frame drops, unnecessary re-renders, and slow startup times.

---

## 1. List Performance: Replacing `FlatList` with `FlashList`

**Before (Slow `FlatList`)**
```tsx
import { FlatList } from 'react-native';

const JournalList = ({ data }) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <JournalCell item={item} onPress={() => { console.log(item.id) }} />}
    />
  );
};
```

**After (Optimized `FlashList` with memo and callbacks)**
```tsx
import React, { useCallback } from 'react';
import { FlashList } from '@shopify/flash-list';

// 1. Memoize the list cell
const JournalCell = React.memo(({ item, onPress }) => (
  <View style={...} onPress={() => onPress(item.id)}>...</View>
), (prev, next) => prev.item.id === next.item.id);

const JournalList = ({ data }) => {
  // 2. Wrap handler in useCallback to prevent re-creating functions
  const handlePress = useCallback((id: string) => {
    console.log(id);
  }, []);

  // 3. useCallback for renderItem
  const renderItem = useCallback(({ item }) => (
    <JournalCell item={item} onPress={handlePress} />
  ), [handlePress]);

  return (
    <FlashList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      estimatedItemSize={80} // VERY IMPORTANT: Estimate average cell height
      getItemType={(item) => item.type} // If you have multiple cell styles
    />
  );
};
```

---

## 2. Re-render Prevention in Dashboard & Charts

**Before (Anti-Pattern / Triggering Re-renders)**
```tsx
import { useState, useEffect } from 'react';

const DashboardScreen = () => {
  const [time, setTime] = useState(Date.now());
  const tasks = useTaskStore(state => state.tasks); // Gets entire array, checking reference on EVERY tick
  
  // Timer causes entire Dashboard + all its children to re-render every second
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View>
      <Clock time={time} />
      <TaskCount tasks={tasks} />
      <EmotionChart /> {/* Unnecessarily re-rendered! */}
    </View>
  );
};
```

**After (Isolating state and using Zustand Selectors)**
```tsx
// 1. Extract the timer into a tiny component that only renders itself
const ClockWidget = () => {
  const [time, setTime] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <Text>{time}</Text>;
};

// 2. Select only primitive values from Zustand to prevent deep-equality checks
const useCompletedTaskCount = () => useTaskStore(state => state.tasks.filter(t => t.isCompleted).length);

// 3. Memoize heavy children
const MemoizedEmotionChart = React.memo(EmotionChart);

const DashboardScreen = () => {
  const completedCount = useCompletedTaskCount(); // Will ONLY re-render if the count integer changes!

  return (
    <View>
      <ClockWidget /> {/* Owns its own fast tick */}
      <Text>Tugas selesai: {completedCount}</Text>
      <MemoizedEmotionChart /> {/* Safe from re-renders */}
    </View>
  );
};
```

---

## 3. Image Optimization

**Before (`Image` from 'react-native')**
```tsx
import { Image } from 'react-native';

<Image source={{ uri: user.avatarUrl }} style={{ width: 100, height: 100 }} />
```

**After (`expo-image` with BlurHash)**
```tsx
import { Image } from 'expo-image';

// Expo Image handles memory caching, disk caching, and progressive blur loading automatically
// Provide a blurhash string generated from your backend for ultra-fast perceived load times.
const blurhash = '|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[';

<Image
  source={user.avatarUrl}
  placeholder={blurhash}
  contentFit="cover"
  transition={500} // Smooth fade margin
  style={{ width: 100, height: 100, borderRadius: 50 }}
/>
```

---

## 4. App Startup & Preloading

To ensure the splash screen doesn't disappear until all data and assets are loaded:

```tsx
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [fontsLoaded] = useFonts({
    'DMSans-Regular': require('./assets/fonts/DMSans-Regular.ttf'),
    'PlayfairDisplay-Bold': require('./assets/fonts/PlayfairDisplay-Bold.ttf'),
  });

  useEffect(() => {
    async function prepare() {
      try {
        // Pre-fetch initial API dashboard data here
        await fetchInitialDashboardState();
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    if (appIsReady && fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [appIsReady, fontsLoaded]);

  if (!appIsReady || !fontsLoaded) {
    return null;
  }

  return <RootLayout />;
}
```

---

## 5. Memory Leaks Fix

**Before (Memory Leak on unmount)**
```tsx
useEffect(() => {
  // Creating a subscription
  supabase.channel('public:messages').on('postgres_changes', payload => handleNewMessage(payload)).subscribe();
  
  // Timer without clearing
  setInterval(() => heartbeat(), 5000);
}, []); // No cleanup function
```

**After (Cleanups)**
```tsx
useEffect(() => {
  const channel = supabase.channel('public:messages')
    .on('postgres_changes', payload => handleNewMessage(payload))
    .subscribe();
    
  const timer = setInterval(() => heartbeat(), 5000);

  // Return a cleanup function that runs when component unmounts
  return () => {
    supabase.removeChannel(channel);
    clearInterval(timer);
  };
}, []);
```
