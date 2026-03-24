import { create } from 'zustand';

const useAppStore = create((set) => ({
  userProfile: {
    name: '',
    bio: '',
  },
  calendarImage: null, 
  parsedBaseEvents: [], // 새로 추가
  selectedValues: [], // 선택된 핵심 가치 (최대 3개)
  
  setProfile: (profile) => set((state) => ({ 
    userProfile: { ...state.userProfile, ...profile } 
  })),
  setCalendarImage: (image) => set({ calendarImage: image }),
  setParsedBaseEvents: (events) => set({ parsedBaseEvents: events }), // 새로 추가
  toggleValue: (valId) => set((state) => {
    const isSelected = state.selectedValues.includes(valId);
    if (isSelected) {
      return { selectedValues: state.selectedValues.filter(id => id !== valId) };
    }
    // 최대 3개 제한
    if (state.selectedValues.length >= 3) {
      alert("삶에서 가장 중요하게 생각하는 가치는 최대 3가지만 선택할 수 있습니다.");
      return state;
    }
    return { selectedValues: [...state.selectedValues, valId] };
  }),
}));

export default useAppStore;
