import { withInstall } from '@/utils';
import basicUpload from './src/BasicUpload.vue';
import uploadImage from './src/components/ImageUpload.vue';
import dragUpload from './src/components/DragUpload.vue'

export const DragUpload = withInstall(dragUpload);
export const ImageUpload = withInstall(uploadImage);
export const BasicUpload = withInstall(basicUpload);
