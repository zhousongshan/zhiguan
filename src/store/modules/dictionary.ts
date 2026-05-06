import { defineStore } from 'pinia';
import { store } from '@/store';
import {
  getDictionaryTypeListApi,
  DictionaryType,
  DictionaryItem,
  getDictionaryTypeItemListByIdApi,
} from '@/api/sys/dictionary';

interface DictionaryState {
  dictionaryList: DictionaryType[];
  dictionaryCodeToId: Record<string, number>;
  dictionaryCodeToItemList: Record<string, DictionaryItem[]>;
  dictionaryCodeToItemOptionList: Record<string, { value: string; label: string }[]>;
  dictionaryCodeToItemObjList: Record<string, Record<string, string>>;
}

export const useDictionaryStore = defineStore({
  id: 'app-dictionary',
  persist: true,
  state: (): DictionaryState => ({
    /**
     * 字典类型列表
     */
    dictionaryList: [],
    /**
     * 字典类型编码到ID的映射
     */
    dictionaryCodeToId: {},
    /**
     * 字典类型编码到选项列表的映射
     */
    dictionaryCodeToItemList: {},
    /**
     * 字典类型编码到选项列表格式化下拉数据的映射
     */
    dictionaryCodeToItemOptionList: {},
    /**
     * 字典类型编码到选项对象的映射
     */
    dictionaryCodeToItemObjList: {},
  }),
  getters: {
    getDictionaryList(state) {
      return state.dictionaryList;
    },
    getDictionaryCodeToId(state) {
      return state.dictionaryCodeToId;
    },
    getDictionaryCodeToItemList(state) {
      return state.dictionaryCodeToItemList;
    },
    getDictionaryCodeToItemOptionList(state) {
      return state.dictionaryCodeToItemOptionList;
    },
    getDictionaryCodeToItemObjList(state) {
      return state.dictionaryCodeToItemObjList;
    },
  },
  actions: {
    async setDictionaryList() {
      const data = await getDictionaryTypeListApi({ disabled: false });
      this.dictionaryList = data;
      this.dictionaryCodeToId = data.reduce(
        (acc, item) => {
          acc[item.typeCode] = item.dictionaryTypeId;
          return acc;
        },
        {} as Record<string, number>,
      );
    },
    async setDictionaryItemList(typeCode: string) {
      const data = await getDictionaryTypeItemListByIdApi({
        dictionaryTypeId: this.getDictionaryIdByCode(typeCode),
      });
      this.dictionaryCodeToItemList[typeCode] = data;
      this.dictionaryCodeToItemOptionList[typeCode] = data.map((item) => ({
        label: item.itemName,
        value: item.itemCode,
      }));
      this.dictionaryCodeToItemObjList[typeCode] = data.reduce(
        (acc, item) => {
          acc[item.itemCode] = item.itemName;
          return acc;
        },
        {} as Record<string, string>,
      );
    },
    getDictionaryIdByCode(code: string) {
      return this.getDictionaryCodeToId[code];
    },
    getDictionaryItemByCodeList(typeCode: string) {
      return this.getDictionaryCodeToItemList[typeCode] || [];
    },
    getDictionaryItemByCodeFormatOptionList(typeCode: string): { value: string; label: string }[] {
      return this.getDictionaryCodeToItemOptionList[typeCode] || [];
    },
    getDictionaryItemByCodeFormatObj(typeCode: string) {
      return this.getDictionaryCodeToItemObjList[typeCode] || {};
    },
    clearDictionaryCodeToItemList() {
      this.dictionaryCodeToItemList = {};
      this.dictionaryCodeToItemOptionList = {};
      this.dictionaryCodeToItemObjList = {};
    },
  },
});

export function useDictionaryStoreWithOut() {
  return useDictionaryStore(store);
}
