import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuestionBank } from '@/types';
import { BANK_META, QUESTION_BANKS } from '@/data/bankMeta';

export interface BankOption {
  id: string;
  name: string;
  value: QuestionBank | string; // 可以是已知的 QuestionBank 或自定義值
  isCustom: boolean;
  createdAt: string;
}

interface BankState {
  banks: BankOption[];

  getBanks: () => BankOption[];
  addBank: (name: string, value: string) => void;
  updateBank: (id: string, name: string) => void;
  deleteBank: (id: string) => void;
  getBankById: (id: string) => BankOption | undefined;
}

function makeDefaultBanks(): BankOption[] {
  return QUESTION_BANKS.map((bank) => ({
    id: bank,
    name: BANK_META[bank].shortName,
    value: bank,
    isCustom: false,
    createdAt: new Date().toISOString(),
  }));
}

/**
 * 把持久化的舊題庫清單與十五個內建預設庫合併：
 * - 舊使用者 localStorage 缺少新預設庫時（如 ai_primary1 / ai_primary2），自動補上；
 * - 使用者改過名的預設庫保留原名稱，不覆蓋；
 * - 自訂庫原樣保留在預設庫之後；
 * - 依 id 與 value 去重，不重複加入。
 */
export function mergeDefaultBanks(persisted: BankOption[] | undefined | null): BankOption[] {
  const existing = Array.isArray(persisted) ? persisted.filter((b) => b && b.id && b.value) : [];
  const defaults = makeDefaultBanks();
  const merged: BankOption[] = [];

  for (const def of defaults) {
    const found = existing.find((b) => b.id === def.id || b.value === def.value);
    merged.push(found ? { ...found, isCustom: false } : def);
  }
  for (const bank of existing) {
    const isDefault = defaults.some((def) => def.id === bank.id || def.value === bank.value);
    if (isDefault) continue;
    if (merged.some((b) => b.id === bank.id || b.value === bank.value)) continue;
    merged.push(bank);
  }
  return merged;
}

export const useBankStore = create<BankState>()(
  persist(
    (set, get) => ({
      banks: makeDefaultBanks(),

      getBanks: () => {
        const merged = mergeDefaultBanks(get().banks);
        // 若舊資料缺了新預設庫，順手寫回，之後每次讀取都一致
        if (merged.length !== get().banks.length) {
          set({ banks: merged });
        }
        return merged;
      },

      addBank: (name, value) => {
        if (get().banks.some((b) => b.value === value)) return;
        const newBank: BankOption = {
          id: `bank_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
          name,
          value,
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ banks: [...state.banks, newBank] }));
      },

      updateBank: (id, name) => {
        set((state) => ({
          banks: state.banks.map((bank) => (bank.id === id ? { ...bank, name } : bank)),
        }));
      },

      deleteBank: (id) => {
        const bank = get().banks.find((b) => b.id === id);
        if (bank && !bank.isCustom) return; // 不允許刪除預設題庫
        set((state) => ({ banks: state.banks.filter((b) => b.id !== id) }));
      },

      getBankById: (id) => get().banks.find((bank) => bank.id === id),
    }),
    {
      name: 'bank-storage',
      version: 7,
      // v1（只有 primary / intermediate）→ v2（四庫）→ v3（六庫）→ v4（七庫，新增 ai2）→ v5（十一庫，新增淨零碳四科）→ v6（十三庫，新增營運智慧初級兩科）→ v7（十五庫，新增 AIoT 初級學科兩科）：合併補齊，不覆蓋使用者資料
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as Partial<BankState>;
        return { ...state, banks: mergeDefaultBanks(state.banks) } as BankState;
      },
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<BankState>;
        return {
          ...currentState,
          ...persisted,
          banks: mergeDefaultBanks(persisted.banks ?? currentState.banks),
        };
      },
    }
  )
);
