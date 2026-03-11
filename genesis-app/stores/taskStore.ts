import { create } from 'zustand';

export interface Task {
  id: string;
  title: string;
  category: 'Emosi' | 'Karier' | 'Akademik' | 'Kesehatan';
  xpReward: number;
  priority: 'Rendah' | 'Sedang' | 'Tinggi';
  deadline?: string;
  isRecurring: boolean;
  recurringType?: 'Harian' | 'Mingguan';
  isCompleted: boolean;
  createdAt: string;
}

interface TaskState {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'isCompleted' | 'createdAt'>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  reorderTasks: (startIndex: number, endIndex: number) => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [
    { id: '1', title: 'Baca artikel AI', category: 'Karier', xpReward: 10, priority: 'Sedang', isRecurring: false, isCompleted: false, createdAt: new Date().toISOString() },
    { id: '2', title: 'Meditasi 5 Menit', category: 'Kesehatan', xpReward: 15, priority: 'Tinggi', isRecurring: true, recurringType: 'Harian', isCompleted: true, createdAt: new Date().toISOString() },
  ],
  
  addTask: (taskData) => set((state) => ({
    tasks: [{
      ...taskData,
      id: Math.random().toString(36).substr(2, 9),
      isCompleted: false,
      createdAt: new Date().toISOString()
    }, ...state.tasks]
  })),

  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter(t => t.id !== id)
  })),

  toggleComplete: (id) => set((state) => ({
    tasks: state.tasks.map(t => 
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
    )
  })),

  reorderTasks: (startIndex, endIndex) => set((state) => {
    const result = Array.from(state.tasks);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return { tasks: result };
  })
}));
