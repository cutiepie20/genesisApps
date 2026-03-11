import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Modal } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as Haptics from 'expo-haptics';
import { X, Calendar as CalendarIcon, Check } from 'lucide-react-native';
import { useTaskStore } from '../stores/taskStore';

const taskSchema = z.object({
  title: z.string().min(3, 'Judul minimal 3 karakter').max(60, 'Maksimal 60 karakter'),
  category: z.enum(['Emosi', 'Karier', 'Akademik', 'Kesehatan'], { required_error: 'Kategori wajib dipilih' }),
  xpReward: z.number(),
  priority: z.enum(['Rendah', 'Sedang', 'Tinggi']),
  isRecurring: z.boolean(),
  recurringType: z.enum(['Harian', 'Mingguan']).optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

export default function AddTaskModal({ isVisible, onClose }: { isVisible: boolean, onClose: () => void }) {
  const addTask = useTaskStore(state => state.addTask);
  const [isSuccess, setIsSuccess] = useState(false);

  const { control, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      category: 'Kesehatan',
      xpReward: 15,
      priority: 'Sedang',
      isRecurring: false,
    }
  });

  const titleWatch = watch('title', '');
  const xpRewardWatch = watch('xpReward');
  const isRecurringWatch = watch('isRecurring');

  useEffect(() => {
    if (isVisible) {
      reset();
      setIsSuccess(false);
    }
  }, [isVisible]);

  const onSubmit = (data: TaskFormData) => {
    // Check recurring rules
    if (data.isRecurring && !data.recurringType) {
      data.recurringType = 'Harian';
    }

    try {
      addTask({
        title: data.title,
        category: data.category,
        xpReward: data.xpReward,
        priority: data.priority,
        isRecurring: data.isRecurring,
        recurringType: data.recurringType,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const XP_STEPS = [5, 10, 15, 25, 50];

  if (!isVisible) return null;

  return (
    <Modal transparent visible={isVisible} animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} className="flex-1 bg-black/40 justify-end">
          <Pressable style={{ flex: 1 }} onPress={onClose} />
          
          <Animated.View 
            entering={SlideInDown.duration(300).springify().damping(20)} 
            exiting={SlideOutDown.duration(200)}
            className="bg-white rounded-t-3xl p-6 pb-10"
          >
            {isSuccess ? (
              <View className="items-center py-12">
                <Animated.View entering={FadeIn.delay(100)} className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center mb-6">
                  <View className="w-14 h-14 rounded-full bg-primary items-center justify-center">
                    <Check size={32} color="white" />
                  </View>
                </Animated.View>
                <Text className="font-heading text-2xl text-text">Tugas Berhasil Ditambahkan!</Text>
                <Text className="font-body text-text-muted mt-2">+ {xpRewardWatch} XP menanti</Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View className="flex-row justify-between items-center mb-6">
                  <Text className="font-heading text-xl text-text">Tambah Mikro-Tugas</Text>
                  <Pressable onPress={onClose} className="p-2 bg-background rounded-full">
                    <X size={20} color="#7F8FA4" />
                  </Pressable>
                </View>

                {/* Judul Tugas */}
                <View className="mb-5">
                  <Text className="font-bodyBold text-sm text-text mb-2">Judul Tugas</Text>
                  <Controller
                    control={control}
                    name="title"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View className={`border ${errors.title ? 'border-emotion-lelah' : 'border-border'} rounded-xl bg-background px-4 py-3 flex-row items-center`}>
                        <TextInput
                          className="flex-1 font-body text-text"
                          placeholder="Contoh: Baca materi Chapter 3..."
                          placeholderTextColor="#A0AABF"
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value}
                          maxLength={60}
                        />
                        <Text className="font-body text-xs text-text-muted ml-2">{titleWatch.length}/60</Text>
                      </View>
                    )}
                  />
                  {errors.title && <Text className="font-body text-xs text-emotion-lelah mt-1 ml-1">{errors.title.message}</Text>}
                </View>

                {/* Kategori */}
                <View className="mb-5">
                  <Text className="font-bodyBold text-sm text-text mb-2">Kategori</Text>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row gap-2 flex-wrap">
                        {['Emosi', 'Karier', 'Akademik', 'Kesehatan'].map(cat => {
                          const isSelected = value === cat;
                          return (
                            <Pressable 
                              key={cat}
                              onPress={() => {
                                Haptics.selectionAsync();
                                onChange(cat);
                              }}
                              className={`px-4 py-2 rounded-full border ${isSelected ? 'border-primary bg-primary/10' : 'border-border bg-background'}`}
                            >
                              <Text className={`font-bodyMedium text-sm ${isSelected ? 'text-primary' : 'text-text-muted'}`}>{cat}</Text>
                            </Pressable>
                          )
                        })}
                      </View>
                    )}
                  />
                  {errors.category && <Text className="font-body text-xs text-emotion-lelah mt-1 ml-1">{errors.category.message}</Text>}
                </View>

                {/* XP Reward (Custom Segment/Slider) */}
                <View className="mb-5">
                  <Text className="font-bodyBold text-sm text-text mb-2">XP Reward</Text>
                  <Controller
                    control={control}
                    name="xpReward"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row bg-background rounded-xl p-1 relative">
                        {XP_STEPS.map((step) => {
                          const isSelected = value === step;
                          return (
                            <Pressable
                              key={step}
                              onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                onChange(step);
                              }}
                              className={`flex-1 items-center justify-center py-2.5 rounded-lg ${isSelected ? 'bg-white shadow-sm' : ''}`}
                            >
                              <Text className={`font-bodyBold text-sm ${isSelected ? 'text-primary' : 'text-text-muted'}`}>{step}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  />
                </View>

                {/* Prioritas & Berulang */}
                <View className="flex-row gap-4 mb-8">
                  <View className="flex-1">
                    <Text className="font-bodyBold text-sm text-text mb-2">Prioritas</Text>
                    <Controller
                      control={control}
                      name="priority"
                      render={({ field: { onChange, value } }) => (
                        <View className="border border-border rounded-xl bg-background overflow-hidden relative">
                          <Pressable 
                            onPress={() => {
                              Haptics.selectionAsync();
                              const next = value === 'Rendah' ? 'Sedang' : value === 'Sedang' ? 'Tinggi' : 'Rendah';
                              onChange(next);
                            }}
                            className="px-4 py-3 flex-row items-center justify-between"
                          >
                            <Text className="font-body text-sm text-text">{value}</Text>
                            <View className={`w-3 h-3 rounded-full ${value === 'Rendah' ? 'bg-emotion-stabil' : value === 'Sedang' ? 'bg-emotion-cemas' : 'bg-emotion-lelah'}`} />
                          </Pressable>
                        </View>
                      )}
                    />
                  </View>

                  <View className="flex-1">
                    <Text className="font-bodyBold text-sm text-text mb-2">Berulang</Text>
                    <Controller
                      control={control}
                      name="isRecurring"
                      render={({ field: { onChange, value } }) => (
                        <View className="border border-border rounded-xl bg-background overflow-hidden relative">
                          <Pressable 
                            onPress={() => {
                              Haptics.selectionAsync();
                              onChange(!value);
                            }}
                            className={`px-4 py-3 flex-row items-center justify-center ${value ? 'bg-primary/15' : ''}`}
                          >
                            <CalendarIcon size={16} color={value ? '#5B86E5' : '#7F8FA4'} />
                            <Text className={`font-body text-sm ml-2 ${value ? 'text-primary' : 'text-text-muted'}`}>
                              {value ? (isRecurringWatch ? watch('recurringType') || 'Harian' : 'Ya') : 'Tidak'}
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    />
                  </View>
                </View>

                {/* Submit Button */}
                <Pressable onPress={handleSubmit(onSubmit)} className="bg-primary py-4 rounded-btn items-center active:opacity-80">
                  <Text className="font-heading text-white text-lg">Simpan Tugas</Text>
                </Pressable>

              </ScrollView>
            )}
          </Animated.View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
