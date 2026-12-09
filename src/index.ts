import { withInstall } from "@farfarfun-ui/utils";
import reCol from "./col";
import reSegmented from "./segmented";
import reText from "./text/ReText.vue";
import reQrcode from "./qrcode";
import reImageVerify from "./image-verify/ReImageVerify.vue";
import reAnimateSelector from "./animate-selector/ReAnimateSelector.vue";
import reCropper from "./cropper";

export const ReCol = withInstall(reCol);
export const ReSegmented = withInstall(reSegmented);
export const ReText = withInstall(reText);
export const ReQrcode = withInstall(reQrcode);
export const ReImageVerify = withInstall(reImageVerify);
export const ReAnimateSelector = withInstall(reAnimateSelector);
export const ReCropper = withInstall(reCropper);

export { animates } from "./animate-selector/animate";
export type { OptionsType } from "./segmented/types";
export type { QrcodeLogo } from "./qrcode";
export type { CaptchaResult } from "./image-verify/ReImageVerify.vue";
export type { ReCropperLocale } from "./cropper";
