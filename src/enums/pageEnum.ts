export enum PageEnum {
  // basic login path
  BASE_LOGIN = '/login',
  // basic home path
  // BASE_HOME = '/dashboard',
  BASE_HOME = '/asset-management-tasks/index' /* TODO: 记得替换为正式的首页,20260226: 应客户要求默认跳转到资管任务 */,
  // error page path
  ERROR_PAGE = '/exception',
  // error log page path
  ERROR_LOG_PAGE = '/error-log/list',
}
export const PageWrapperFixedHeightKey = 'PageWrapperFixedHeight';
