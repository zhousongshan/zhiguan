import { defineApplicationConfig } from '@vben/vite-config';
import mkcert from 'vite-plugin-mkcert';

export default defineApplicationConfig({
  overrides: {
    optimizeDeps: {
      include: [
        'echarts/core',
        'echarts/charts',
        'echarts/components',
        'echarts/renderers',
        'qrcode',
        '@iconify/iconify',
        'ant-design-vue/es/locale/zh_CN',
        'ant-design-vue/es/locale/en_US',
      ],
    },
    // 开启https
    // plugins: [mkcert()],
    server: {
      proxy: {
        // '/api': {
        //   target: 'https://asset-management.t.haikevr.com',
        //   changeOrigin: true,
        //   ws: true,
        //   // rewrite: (path) => path.replace(new RegExp(`^/api`), ''),
        //   // only https
        //   // secure: false
        // },
        '/api': {
          // target: 'https://asset-management.t.haikevr.com',
          // target: 'http://192.168.50.166:8080',
          // target: 'http://192.168.100.102:8080',
          // 10.70.101.131
          target: 'http://192.168.93.32:8080',
          changeOrigin: true,
          ws: true,
        },
        // "/asset": {
        //   target: 'http://sanya-image.haikevr.com',
        //   changeOrigin: true,
        //   ws: true,
        // },
  
      },
      open: true, // 项目启动后，自动打开
      warmup: {
        clientFiles: ['./index.html', './src/{views,components}/*'],
      },
    },
  },
});
