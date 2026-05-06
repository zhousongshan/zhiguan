<template>
  <div style="display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden">
    <!-- 图片预览 -->
    <template v-if="fileType === 'image'">
      <div
        style="
          display: flex;
          flex: 1;
          align-items: center;
          justify-content: center;
          padding: 16px;
          overflow: auto;
        "
      >
        <Spin :spinning="loading">
          <img
            v-if="filePath"
            :src="filePath"
            :alt="fileName || '财报预览'"
            style="max-width: 100%; max-height: 100%; object-fit: contain"
          />
          <div
            v-else
            style="padding: 40px 0; color: rgb(0 0 0 / 45%); font-size: 14px; text-align: center"
          >
            暂无预览文件
          </div>
        </Spin>
      </div>
    </template>

    <!-- Excel 预览 -->
    <template v-else-if="fileType === 'excel'">
      <Spin
        :spinning="loading || excelLoading"
        style="display: flex; flex: 1; flex-direction: column; min-height: 0"
      >
        <!-- Sheet 标签栏 -->
        <div
          v-if="sheetNames.length > 1"
          style="
            display: flex;
            gap: 0;
            flex-shrink: 0;
            overflow-x: auto;
            border-bottom: 1px solid #d9d9d9;
            background: #fafafa;
          "
        >
          <div
            v-for="name in sheetNames"
            :key="name"
            :style="{
              padding: '6px 16px',
              fontSize: '12px',
              cursor: 'pointer',
              borderBottom: activeSheet === name ? '2px solid #1890ff' : '2px solid transparent',
              color: activeSheet === name ? '#1890ff' : 'rgba(0,0,0,0.65)',
              background: activeSheet === name ? '#fff' : 'transparent',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }"
            @click="switchSheet(name)"
          >
            {{ name }}
          </div>
        </div>

        <!-- 表格内容 -->
        <div v-if="sheetData.length > 0" style="flex: 1; min-height: 0; overflow: auto">
          <table
            style="width: max-content; min-width: 100%; border-collapse: collapse; font-size: 12px"
          >
            <tr v-for="(row, rIdx) in sheetData" :key="rIdx">
              <td
                v-for="(cell, cIdx) in row"
                :key="cIdx"
                :style="{
                  border: '1px solid #e8e8e8',
                  padding: '4px 8px',
                  whiteSpace: 'nowrap',
                  background: rIdx === 0 ? '#fafafa' : '#fff',
                  fontWeight: rIdx === 0 ? '600' : 'normal',
                  color: 'rgba(0,0,0,0.85)',
                  maxWidth: '300px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }"
              >
                {{ cell ?? '' }}
              </td>
            </tr>
          </table>
        </div>

        <!-- 无数据 / 加载失败 -->
        <div
          v-else-if="!excelLoading && !loading"
          style="
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
            min-height: 200px;
          "
        >
          <div style="color: rgb(0 0 0 / 45%); text-align: center">
            <FileExcelOutlined style="margin-bottom: 16px; color: #52c41a; font-size: 48px" />
            <div style="margin-bottom: 8px; font-size: 14px">
              {{ excelError || (filePath ? '加载 Excel 文件中...' : '暂无 Excel 文件') }}
            </div>
          </div>
        </div>
      </Spin>
    </template>

    <!-- 其他文件类型占位 -->
    <template v-else>
      <div
        style="display: flex; flex: 1; align-items: center; justify-content: center; padding: 16px"
      >
        <div style="color: rgb(0 0 0 / 45%); font-size: 14px; text-align: center">
          不支持预览此文件类型
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue';
  import { Spin } from 'ant-design-vue';
  import { FileExcelOutlined } from '@ant-design/icons-vue';
  import { read, utils } from 'xlsx';
  import type { WorkBook } from 'xlsx';

  const props = defineProps<{
    /** 文件访问路径 */
    filePath?: string;
    /** 文件名 */
    fileName?: string;
    /** 文件类型：image / excel / other */
    fileType?: string;
    /** 加载状态 */
    loading?: boolean;
  }>();

  // Excel 预览状态
  const excelLoading = ref(false);
  const excelError = ref('');
  const sheetNames = ref<string[]>([]);
  const activeSheet = ref('');
  const sheetData = ref<(string | number | boolean | null)[][]>([]);
  let workbook: WorkBook | null = null;

  /** 切换 Sheet */
  function switchSheet(name: string) {
    activeSheet.value = name;
    if (workbook) {
      const ws = workbook.Sheets[name];
      if (ws) {
        sheetData.value = utils.sheet_to_json<(string | number | boolean | null)[]>(ws, {
          header: 1,
          defval: null,
        });
      }
    }
  }

  /** 加载 Excel 文件 */
  async function loadExcel(url: string) {
    excelLoading.value = true;
    excelError.value = '';
    sheetNames.value = [];
    sheetData.value = [];
    workbook = null;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      workbook = read(arrayBuffer, { type: 'array' });

      sheetNames.value = workbook.SheetNames;
      if (sheetNames.value.length > 0) {
        switchSheet(sheetNames.value[0]);
      }
    } catch (e: any) {
      console.error('Excel 预览加载失败:', e);
      excelError.value = 'Excel 文件加载失败';
    } finally {
      excelLoading.value = false;
    }
  }

  // 监听 filePath 变化，自动加载 Excel
  watch(
    () => props.filePath,
    (newPath) => {
      if (props.fileType === 'excel' && newPath) {
        loadExcel(newPath);
      }
    },
    { immediate: true },
  );
</script>
