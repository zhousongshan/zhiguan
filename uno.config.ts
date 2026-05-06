import { defineConfig, presetTypography, presetUno } from 'unocss';

export default defineConfig({
  presets: [presetUno(), presetTypography()],
  theme: {
    colors: {
      // 主题色配置
      primary: {
        DEFAULT: '#9a1e13',
        50: '#fef2f2',
        100: '#fee2e2',
        200: '#fecaca',
        300: '#fca5a5',
        400: '#f87171',
        500: '#ef4444',
        600: '#dc2626',
        700: '#9a1e13' /* MEMO: 主题色：暗红色 */,
        800: '#7f1d1d',
        900: '#651111',
      },
      // 可以添加其他自定义颜色
      // brand: '#9a1e13',
    },
  },
});
