import { withInstall } from '@/utils';
import RatingLevelTagComponent from './src/RatingLevelTag.vue';

export {
  parseRatingLevelTagKind,
  RATING_LEVEL_TAG_FALLBACK_STYLE,
  RATING_LEVEL_TAG_LABEL,
  RATING_LEVEL_TAG_STYLE,
  RATING_LEVEL_ZH_TO_KIND,
  RatingLevelTagKind,
} from './src/types';

export const RatingLevelTag = withInstall(RatingLevelTagComponent);
