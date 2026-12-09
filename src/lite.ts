import { withInstall } from "@farfarfun-ui/utils";
import reCol from "./col";
import reSegmented from "./segmented";
import reEllipsisText from "./ellipsis-text/ReEllipsisText.vue";
import reImageVerify from "./image-verify/ReImageVerify.vue";
import reAnimateSelector from "./animate-selector/ReAnimateSelector.vue";
import labelTooltip from "./label-tooltip/LabelTooltip.vue";
import tagInput from "./tag-input/TagInput.vue";
import singleFileUpload from "./single-file-upload/SingleFileUpload.vue";

export const ReCol = withInstall(reCol);
export const ReSegmented = withInstall(reSegmented);
export const ReEllipsisText = withInstall(reEllipsisText);
export const ReImageVerify = withInstall(reImageVerify);
export const ReAnimateSelector = withInstall(reAnimateSelector);
export const LabelTooltip = withInstall(labelTooltip);
export const TagInput = withInstall(tagInput);
export const SingleFileUpload = withInstall(singleFileUpload);

export { animates } from "./animate-selector/animate";
export type { OptionsType } from "./segmented/types";
export type { CaptchaResult } from "./image-verify/ReImageVerify.vue";
export type { TagInputProps } from "./tag-input/TagInput.vue";
