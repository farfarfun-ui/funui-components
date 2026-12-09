import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import {
  animates,
  LabelTooltip,
  ReAnimateSelector,
  ReCol,
  ReEllipsisText,
  ReImageVerify,
  ReSegmented,
  SingleFileUpload,
  TagInput
} from "../src";

describe("@farfarfun-ui/components", () => {
  it("ReCol renders slot inside el-col", () => {
    const wrapper = mount(ReCol, {
      props: { value: 12 },
      slots: { default: "<span>col-content</span>" }
    });
    expect(wrapper.text()).toBe("col-content");
  });

  it("ReSegmented renders options and emits change", async () => {
    const wrapper = mount(ReSegmented, {
      props: {
        modelValue: 0,
        options: [
          { label: "One", value: 1 },
          { label: "Two", value: 2 }
        ]
      }
    });
    const labels = wrapper.findAll("label.pure-segmented-item");
    expect(labels).toHaveLength(2);
    await labels[1].trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([1]);
    expect(wrapper.emitted("change")?.[0]?.[0]).toMatchObject({ index: 1 });
  });

  it("ReImageVerify invokes fetcher and updates modelValue", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      imageUrl: "/captcha.png",
      key: "k-123",
      length: 4
    });
    const wrapper = mount(ReImageVerify, {
      props: { fetcher }
    });
    await new Promise(r => setTimeout(r, 150));
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["k-123"]);
    expect(wrapper.emitted("loaded")?.[0]?.[0]).toMatchObject({ key: "k-123" });
  });

  it("ReAnimateSelector mounts without vue-i18n and exposes animates list", () => {
    expect(animates.length).toBeGreaterThan(50);
    const wrapper = mount(ReAnimateSelector, {
      props: { modelValue: "fadeIn" }
    });
    expect(wrapper.exists()).toBe(true);
    wrapper.unmount();
  });

  it("ReEllipsisText renders text cleanly without tippy", () => {
    const wrapper = mount(ReEllipsisText, {
      props: { text: "Long content text", lineClamp: 2 }
    });
    expect(wrapper.text()).toContain("Long content text");
    expect(wrapper.find(".funui-ellipsis-text--multi").exists()).toBe(true);
    wrapper.unmount();
  });

  it("LabelTooltip renders label and optional description tooltip", () => {
    const wrapper = mount(LabelTooltip, {
      props: { label: "Field", description: "Help text" }
    });
    expect(wrapper.text()).toContain("Field");
    expect(wrapper.find("svg.funui-label-tooltip__icon").exists()).toBe(true);
    wrapper.unmount();
  });

  it("TagInput adds and removes tags without vue-i18n", async () => {
    const wrapper = mount(TagInput, {
      props: { modelValue: ["alpha"] }
    });
    expect(wrapper.text()).toContain("alpha");
    const input = wrapper.find("input");
    await input.setValue("beta");
    await input.trigger("keyup.enter");
    expect(wrapper.emitted("change")?.[0]?.[0]).toEqual(["alpha", "beta"]);
    wrapper.unmount();
  });

  it("SingleFileUpload mounts with initial value", () => {
    const wrapper = mount(SingleFileUpload, {
      props: { modelValue: "https://example.com/a.png", isImageFile: true }
    });
    expect(wrapper.exists()).toBe(true);
    wrapper.unmount();
  });
});
