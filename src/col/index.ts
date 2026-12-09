import { ElCol } from "element-plus";
import { defineComponent, h } from "vue";

/** 封装 element-plus 的 el-col，统一各断点列数 */
export default defineComponent({
  name: "ReCol",
  props: {
    value: {
      type: Number,
      default: 24
    }
  },
  render() {
    const attrs = this.$attrs;
    const val = this.value;
    return h(
      ElCol,
      {
        xs: val,
        sm: val,
        md: val,
        lg: val,
        xl: val,
        ...attrs
      },
      { default: () => this.$slots.default?.() }
    );
  }
});
