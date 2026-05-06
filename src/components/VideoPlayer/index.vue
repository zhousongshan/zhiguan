<template>
  <BasicModal
    v-bind="$attrs"
    width="850px"
    title="视频"
    cancelText="关闭"
    :showOkBtn="false"
    @register="registerModel"
  >
    <videoPlay :options="options" :src="src" />
  </BasicModal>
</template>

<script lang="ts">
  import { defineComponent, reactive, ref } from 'vue';
  import 'vue3-video-play/dist/style.css';
  import { videoPlay } from 'vue3-video-play';
  import { BasicModal, useModalInner } from '/@/components/Modal';

  export default defineComponent({
    name: 'PlayerModal',
    components: { videoPlay, BasicModal },
    setup() {
      let src = ref<string>('');
      const options = reactive({
        width: '800px', //播放器高度
        height: '450px', //播放器高度
        color: '#409eff', //主题色
        title: '', //视频名称
        muted: false, //静音
        webFullScreen: false,
        speedRate: ['0.75', '1.0', '1.25', '1.5', '2.0'], //播放倍速
        autoPlay: false, //自动播放
        loop: false, //循环播放
        mirror: false, //镜像画面
        ligthOff: false, //关灯模式
        volume: 0.3, //默认音量大小
        control: true, //是否显示控制
        controlBtns: [
          'audioTrack',
          'quality',
          'speedRate',
          'volume',
          'setting',
          'pip',
          'pageFullScreen',
          'fullScreen',
        ], //显示所有按钮,
      });
      const [registerModel] = useModalInner((data) => {
        src.value = data.src;
      });

      return {
        options,
        src,
        registerModel,
      };
    },
  });
</script>

<style></style>
