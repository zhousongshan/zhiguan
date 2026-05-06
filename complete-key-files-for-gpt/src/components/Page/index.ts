import { withInstall } from '@/utils';

import pageFooter from './src/PageFooter.vue';
import pageWrapper from './src/PageWrapper.vue';
import pageBackBreadcrumb from './src/PageBackBreadcrumb.vue';

export const PageFooter = withInstall(pageFooter);
export const PageWrapper = withInstall(pageWrapper);
export const PageBackBreadcrumb = withInstall(pageBackBreadcrumb);

export type { PageBackBreadcrumbSegment } from './src/pageBackBreadcrumbTypes';
