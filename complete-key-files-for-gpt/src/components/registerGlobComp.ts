import type { App } from 'vue';
import { Button } from './Button';
import { RatingLevelTag } from './RatingLevelTag';
import { Input, Layout } from 'ant-design-vue';
import VXETable from 'vxe-table';

export function registerGlobComp(app: App) {
  app.use(Input).use(Button).use(Layout).use(RatingLevelTag).use(VXETable);
}
