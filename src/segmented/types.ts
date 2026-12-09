import type { Component, VNode } from "vue";
import type { iconType } from "@farfarfun-ui/icon";

export interface OptionsType {
  /** 文字 */
  label?: string | (() => VNode | Component);
  /** 图标（采用 @farfarfun-ui/icon 的 useRenderIcon 渲染） */
  icon?: string | Component;
  /** 图标属性与样式配置 */
  iconAttrs?: iconType;
  /** 值 */
  value?: any;
  /** 是否禁用 */
  disabled?: boolean;
  /** tooltip 提示 */
  tip?: string;
}
