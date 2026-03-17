import { create } from "zustand";
import { MealItemData } from "./calculations";

interface MealBuilderItem extends MealItemData {
  id: string;
}

interface AppStore {
  // Meal builder
  mealItems: MealBuilderItem[];
  addMealItem: (item: MealItemData) => void;
  removeMealItem: (id: string) => void;
  clearMealItems: () => void;
  setMealItems: (items: MealBuilderItem[]) => void;

  // Active tab
  activeTab: "today" | "meal";
  setActiveTab: (tab: "today" | "meal") => void;

  // Water tracker (local state per day)
  waterGlasses: number;
  setWaterGlasses: (n: number) => void;
  addWaterGlass: () => void;
  removeWaterGlass: () => void;

  // Toast
  toast: { message: string; visible: boolean };
  showToast: (message: string) => void;
  hideToast: () => void;

  // Dashboard refresh trigger
  refreshKey: number;
  triggerRefresh: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Meal builder
  mealItems: [],
  addMealItem: (item) =>
    set((state) => ({
      mealItems: [
        ...state.mealItems,
        { ...item, id: crypto.randomUUID() },
      ],
    })),
  removeMealItem: (id) =>
    set((state) => ({
      mealItems: state.mealItems.filter((i) => i.id !== id),
    })),
  clearMealItems: () => set({ mealItems: [] }),
  setMealItems: (items) => set({ mealItems: items }),

  // Active tab
  activeTab: "today",
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Water tracker
  waterGlasses: 0,
  setWaterGlasses: (n) => set({ waterGlasses: n }),
  addWaterGlass: () =>
    set((state) => ({
      waterGlasses: Math.min(state.waterGlasses + 1, 8),
    })),
  removeWaterGlass: () =>
    set((state) => ({
      waterGlasses: Math.max(state.waterGlasses - 1, 0),
    })),

  // Toast
  toast: { message: "", visible: false },
  showToast: (message) => {
    set({ toast: { message, visible: true } });
    setTimeout(() => {
      set({ toast: { message: "", visible: false } });
    }, 3000);
  },
  hideToast: () => set({ toast: { message: "", visible: false } }),

  // Dashboard refresh
  refreshKey: 0,
  triggerRefresh: () =>
    set((state) => ({ refreshKey: state.refreshKey + 1 })),
}));
