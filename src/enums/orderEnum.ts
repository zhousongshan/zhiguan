export enum OrderType {
  /** 设备安装 */
  EQUIPT_INSTALL = 0,
  /** 设备维修 */
  EQUIPT_REPAIR = 1,
  /** 设备移机 */
  EQUIPT_RELOCATION = 2,
  /** 设备保养 */
  EQUIPT_MAINTAIN = 3,

  /**
   * 设备冻结
   */
  EQUIPT_FREEZE = 4,
}

export enum OrderStatus {
  /**
   * PENDING_ORDER(0, "待接单"),
    PENDING_ONSITE (1, "待上门"),
    ARRIVED(2, "已到达"),
    PENDING_PAY(3, "待支付"),
    PENDING_EVALUATE(4, "待评价"),
    COMPLETED(5, "已完成"),
    CANCELED(6, "已取消"),
    REFUNDING(7, "退款中")
   */

  /** 待接单 */
  PENDING_ORDER = 0,
  /** 待上门 */
  PENDING_HOME = 1,
  /** 已到达 */
  ARRIVED = 2,

  /** 待评价 */
  PENDING_EVALUATE = 3,

  /**'已完成' */
  DONE = 4,
  /** 已取消 */
  CANCELEDE = 5,
  /** 退款中 */
  REFUNDING = 6,
}

export enum EnginnerOrderStatus {
  // /** 待支付 */
  // PENDING_PAY = 0,
  /** 待上门 */
  PENDING_HOME = 1,
  /** 已到达 */
  ARRIVED = 2,
  /**'已完成' */
  DONE = 3,
  /** 已取消 */
  CANCELEDE = 4,
}

export enum FundStatus {
  /** 待结算 */
  PENDING_SETTLED = 0,
  /** 已冻结 */
  FROZEN = 1,
  /** 已结算 */
  HAVE_ALREADY_SETTLED = 2,
  /**'已提现' */
  WITHDRAWN = 3,
  /**
   * 解除冻结
   */
  UNFROZEN = 4,
}

export enum PaymentStatus {
  /**
   * 钱包支付
   */
  WALLET_PAY = 0,
  /**
   * 微信支付
   */
  WECHAT_PAY = 1,
}
