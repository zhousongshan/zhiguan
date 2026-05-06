<template>
  <Teleport to="body">
    <!-- 遮罩层 -->
    <Transition name="fade">
      <div v-if="visible" :class="`${prefixCls}-overlay`" @click="handleClose"></div>
    </Transition>
    <!-- 面板主体 -->
    <Transition name="slide-right">
      <div v-if="visible" :class="prefixCls">
        <!-- ====== 顶部导航栏 ====== -->
        <div :class="`${prefixCls}__header`">
          <div :class="`${prefixCls}__header-left`">
            <!-- 闪光图标 -->
            <span :class="`${prefixCls}__header-icon`">
              <Icon icon="ph:magic-wand-fill" :size="20" color="#3b82f6" />
            </span>
            <span :class="`${prefixCls}__header-title`">资管助手</span>
          </div>
          <div :class="`${prefixCls}__header-right`">
            <!-- 历史记录图标 -->
            <button :class="`${prefixCls}__header-action`" title="历史记录" @click="handleHistory">
              <Icon icon="ant-design:history-outlined" :size="18" />
            </button>
            <!-- 关闭按钮 -->
            <button :class="`${prefixCls}__header-action`" title="关闭" @click="handleClose">
              <Icon icon="ant-design:close-outlined" :size="18" />
            </button>
          </div>
        </div>

        <!-- ====== 核心对话流区域 ====== -->
        <div :class="`${prefixCls}__body`">
          <!-- 欢迎消息气泡 -->
          <div :class="`${prefixCls}__welcome`">
            <div :class="`${prefixCls}__welcome-title`">
              <!-- 挥手图标 -->
              <span :class="`${prefixCls}__wave-icon`">👋</span>
              <span>你好，我是资管助手</span>
            </div>
            <p :class="`${prefixCls}__welcome-text`">
              基于人工智能的资管产品助理，深度融合科学城集团资产管理动态指标库及财务数据库，致力于创造卓越的智能化管理体验。
            </p>
          </div>

          <!-- 快捷指令区 -->
          <div :class="`${prefixCls}__shortcuts`">
            <p :class="`${prefixCls}__shortcuts-label`">我可以帮你：</p>
            <div :class="`${prefixCls}__shortcuts-list`">
              <button
                v-for="(cmd, index) in quickCommands"
                :key="index"
                :class="`${prefixCls}__shortcut-card`"
                @click="handleQuickCommand(cmd)"
              >
                <span :class="`${prefixCls}__shortcut-index`">{{ index + 1 }}</span>
                <span>{{ cmd }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- ====== 底部功能与输入区 ====== -->
        <div :class="`${prefixCls}__footer`">
          <!-- 功能快捷标签组 -->
          <div :class="`${prefixCls}__tags`">
            <button
              v-for="(tag, index) in quickTags"
              :key="index"
              :class="`${prefixCls}__tag`"
              @click="handleTag(tag)"
            >
              {{ tag }}
            </button>
          </div>

          <!-- 输入栏容器 -->
          <div :class="`${prefixCls}__input-bar`">
            <!-- 附件按钮 -->
            <button :class="`${prefixCls}__attach-btn`" title="添加附件" @click="handleAttach">
              <Icon icon="ant-design:paper-clip-outlined" :size="20" />
            </button>
            <!-- 输入框 -->
            <textarea
              v-model="inputText"
              :class="`${prefixCls}__input`"
              placeholder="输入你的问题..."
              rows="1"
              @keydown.enter.exact.prevent="handleSend"
              @input="autoResize"
              ref="textareaRef"
            ></textarea>
            <!-- 发送按钮 -->
            <button
              :class="[
                `${prefixCls}__send-btn`,
                inputText.trim() && `${prefixCls}__send-btn--active`,
              ]"
              title="发送"
              @click="handleSend"
            >
              <Icon icon="ant-design:send-outlined" :size="18" color="#fff" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { useDesign } from '@/hooks/web/useDesign';
  import Icon from '@/components/Icon/Icon.vue';

  defineOptions({ name: 'AiAssistantPanel' });

  defineProps({
    visible: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['update:visible', 'close']);

  const { prefixCls } = useDesign('ai-assistant-panel');

  const inputText = ref('');
  const textareaRef = ref<HTMLTextAreaElement | null>(null);

  // 快捷指令
  const quickCommands = [
    '补充表格内容',
    '识别关键财务指标与资产运营状态异常波动',
    '生成可视化报表',
  ];
  // 快捷标签
  const quickTags = ['文档识别', 'PDF 解析', '会议语音转文字'];

  function handleClose() {
    emit('update:visible', false);
    emit('close');
  }

  function handleHistory() {
    message.info('需求确认中');
  }

  function handleQuickCommand(_cmd: string) {
    message.info('需求确认中');
  }

  function handleTag(_tag: string) {
    message.info('需求确认中');
  }

  function handleAttach() {
    message.info('需求确认中');
  }

  function handleSend() {
    const text = inputText.value.trim();
    if (!text) return;
    message.info('功能开发中');
    inputText.value = '';
    /* MEMO: 发送消息后自动调整输入框高度 */
    // nextTick(() => autoResize());
  }

  function autoResize() {
    const el = textareaRef.value;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }
</script>

<style lang="less" scoped>
  @prefix-cls: ~'@{namespace}-ai-assistant-panel';

  // ======== 过渡动画 ========
  .slide-right-enter-active,
  .slide-right-leave-active {
    transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .slide-right-enter-from,
  .slide-right-leave-to {
    transform: translateX(100%);
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  // ======== 遮罩层 ========
  .@{prefix-cls}-overlay {
    position: fixed;
    inset: 0;
    z-index: 999;
    background: rgb(0 0 0 / 25%);
  }

  // ======== 面板主体 ========
  .@{prefix-cls} {
    display: flex;
    position: fixed;
    z-index: 1000;
    top: 0;
    right: 0;
    flex-direction: column;
    width: 400px;
    max-width: 100vw;
    height: 100vh;
    background: #f7f8fa;
    box-shadow: -4px 0 24px rgb(0 0 0 / 12%);

    // ====== 顶部导航栏 ======
    &__header {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: space-between;
      height: 56px;
      padding: 0 16px;
      border-bottom: 1px solid #e8e8e8;
      background: #fff;
    }

    &__header-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    &__header-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #3b82f6;
    }

    &__header-title {
      color: #1f2937;
      font-size: 16px;
      font-weight: 600;
    }

    &__header-right {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    &__header-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      transition: all 0.2s ease;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: #6b7280;
      cursor: pointer;

      &:hover {
        background: #f3f4f6;
        color: #1f2937;
      }
    }

    // ====== 核心对话流区域 ======
    &__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 20px 16px;
      overflow-y: auto;
      gap: 16px;
    }

    // === 欢迎消息气泡 ===
    &__welcome {
      padding: 16px;
      border-radius: 12px;
      background: #f0f1f3;
    }

    &__welcome-title {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      color: #1f2937;
      font-size: 15px;
      font-weight: 600;
      gap: 8px;
    }

    &__wave-icon {
      font-size: 20px;
      line-height: 1;
    }

    &__welcome-text {
      margin: 0;
      color: #4b5563;
      font-size: 13px;
      line-height: 1.6;
    }

    // === 快捷指令区 ===
    &__shortcuts {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    &__shortcuts-label {
      margin: 0;
      padding-left: 2px;
      color: #6b7280;
      font-size: 13px;
    }

    &__shortcuts-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    &__shortcut-card {
      display: flex;
      align-items: center;
      width: 100%;
      padding: 12px 14px;
      transition: all 0.2s ease;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #fff;
      color: #374151;
      font-size: 13px;
      line-height: 1.5;
      text-align: left;
      cursor: pointer;
      gap: 10px;

      &:hover {
        border-color: #93c5fd;
        background: #eff6ff;
        box-shadow: 0 1px 4px rgb(59 130 246 / 10%);
      }
    }

    &__shortcut-index {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background: #eff6ff;
      color: #3b82f6;
      font-size: 12px;
      font-weight: 600;
    }

    // ====== 底部功能与输入区 ======
    &__footer {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      padding: 12px 16px;
      border-top: 1px solid #e8e8e8;
      background: #fff;
      gap: 12px;
    }

    // === 功能快捷标签组 ===
    &__tags {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    &__tag {
      display: inline-flex;
      align-items: center;
      height: 28px;
      padding: 0 12px;
      transition: all 0.2s ease;
      border: 1px solid #d1d5db;
      border-radius: 14px;
      background: #fff;
      color: #4b5563;
      font-size: 12px;
      white-space: nowrap;
      cursor: pointer;

      &:hover {
        border-color: #93c5fd;
        background: #eff6ff;
        color: #2563eb;
      }
    }

    // === 输入栏容器 ===
    &__input-bar {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      padding: 8px 10px;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 -1px 4px rgb(0 0 0 / 3%);
    }

    &__attach-btn {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      transition: all 0.2s ease;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: #9ca3af;
      cursor: pointer;

      &:hover {
        background: #f3f4f6;
        color: #4b5563;
      }
    }

    &__input {
      flex: 1;
      min-height: 32px;
      max-height: 120px;
      padding: 6px 0;
      border: none;
      outline: none;
      background: transparent;
      color: #1f2937;
      font-size: 14px;
      line-height: 1.5;
      resize: none;

      &::placeholder {
        color: #9ca3af;
      }
    }

    &__send-btn {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      transition: all 0.2s ease;
      border: none;
      border-radius: 50%;
      background: #d1d5db;
      color: #fff;
      cursor: default;

      &--active {
        background: #3b82f6;
        box-shadow: 0 2px 6px rgb(59 130 246 / 30%);
        cursor: pointer;

        &:hover {
          background: #2563eb;
        }
      }
    }
  }
</style>
