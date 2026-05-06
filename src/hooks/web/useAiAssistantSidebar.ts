import { ref } from 'vue';

/**
 * 资管助手侧边栏共享状态
 * 用于在 header 按钮和资管任务页面之间共享侧边栏的显示状态
 */
const sidebarVisible = ref(true);

export function useAiAssistantSidebar() {
  function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value;
  }

  function setSidebarVisible(visible: boolean) {
    sidebarVisible.value = visible;
  }

  return {
    sidebarVisible,
    toggleSidebar,
    setSidebarVisible,
  };
}
