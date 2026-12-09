import {
  computed,
  defineComponent,
  nextTick,
  type PropType,
  ref,
  unref,
  watch
} from "vue";
import { ElLoading } from "element-plus";
import { cloneDeep, isString } from "@farfarfun-ui/utils";
import QRCode, { type QRCodeRenderersOptions } from "qrcode";
import "./style.css";

export interface QrcodeLogo {
  src?: string;
  logoSize?: number;
  bgColor?: string;
  borderSize?: number;
  crossOrigin?: string;
  borderRadius?: number;
  logoRadius?: number;
}

const props = {
  tag: {
    type: String as PropType<"canvas" | "img">,
    default: "canvas",
    validator: (v: string) => ["canvas", "img"].includes(v)
  },
  text: {
    type: [String, Array] as PropType<string | Array<Record<string, any>>>,
    default: null
  },
  options: {
    type: Object as PropType<QRCodeRenderersOptions>,
    default: (): QRCodeRenderersOptions => ({})
  },
  width: {
    type: Number,
    default: 200
  },
  logo: {
    type: [String, Object] as PropType<Partial<QrcodeLogo> | string>,
    default: (): QrcodeLogo | string => ""
  },
  disabled: {
    type: Boolean,
    default: false
  },
  disabledText: {
    type: String,
    default: ""
  }
};

export default defineComponent({
  name: "ReQrcode",
  directives: {
    loading: ElLoading.directive
  },
  props,
  emits: ["done", "click", "disabled-click"],
  setup(props, { emit }) {
    const { toCanvas, toDataURL } = QRCode;
    const loading = ref(true);
    const wrapRef = ref<HTMLCanvasElement | HTMLImageElement | null>(null);
    const renderText = computed(() => (props.text ? String(props.text) : ""));
    const wrapStyle = computed(() => ({
      width: `${props.width}px`,
      height: `${props.width}px`
    }));

    const getErrorCorrectionLevel = (content: string) => {
      if (content.length > 36) return "M";
      if (content.length > 16) return "Q";
      return "H";
    };

    const getOriginWidth = async (
      content: string,
      options: QRCodeRenderersOptions
    ) => {
      const _canvas = document.createElement("canvas");
      await toCanvas(_canvas, content, options);
      return _canvas.width;
    };

    const canvasRoundRect = (ctx: CanvasRenderingContext2D) => {
      return (x: number, y: number, w: number, h: number, r: number) => {
        const minSize = Math.min(w, h);
        if (r > minSize / 2) r = minSize / 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        return ctx;
      };
    };

    const createLogoCode = (canvasRef: HTMLCanvasElement) => {
      const canvasWidth = canvasRef.width;
      const logoOptions: QrcodeLogo = Object.assign(
        {
          logoSize: 0.15,
          bgColor: "#ffffff",
          borderSize: 0.05,
          crossOrigin: "anonymous",
          borderRadius: 8,
          logoRadius: 0
        },
        isString(props.logo) ? {} : props.logo
      );
      const {
        logoSize = 0.15,
        bgColor = "#ffffff",
        borderSize = 0.05,
        crossOrigin = "anonymous",
        borderRadius = 8,
        logoRadius = 0
      } = logoOptions;
      const logoSrc = isString(props.logo) ? props.logo : props.logo.src;
      const logoWidth = canvasWidth * logoSize;
      const logoXY = (canvasWidth * (1 - logoSize)) / 2;
      const logoBgWidth = canvasWidth * (logoSize + borderSize);
      const logoBgXY = (canvasWidth * (1 - logoSize - borderSize)) / 2;
      const ctx = canvasRef.getContext("2d");
      if (!ctx) return;

      canvasRoundRect(ctx)(
        logoBgXY,
        logoBgXY,
        logoBgWidth,
        logoBgWidth,
        borderRadius
      );
      ctx.fillStyle = bgColor;
      ctx.fill();

      const image = new Image();
      if (crossOrigin || logoRadius) {
        image.setAttribute("crossOrigin", crossOrigin);
      }
      if (logoSrc) image.src = logoSrc;

      return new Promise<string>(resolve => {
        image.onload = () => {
          if (logoRadius) {
            const canvasImage = document.createElement("canvas");
            canvasImage.width = logoXY + logoWidth;
            canvasImage.height = logoXY + logoWidth;
            const imageCanvas = canvasImage.getContext("2d");
            if (imageCanvas) {
              imageCanvas.drawImage(image, logoXY, logoXY, logoWidth, logoWidth);
              canvasRoundRect(ctx)(
                logoXY,
                logoXY,
                logoWidth,
                logoWidth,
                logoRadius
              );
              const fillStyle = ctx.createPattern(canvasImage, "no-repeat");
              if (fillStyle) {
                ctx.fillStyle = fillStyle;
                ctx.fill();
              }
            }
          } else {
            ctx.drawImage(image, logoXY, logoXY, logoWidth, logoWidth);
          }
          resolve(canvasRef.toDataURL());
        };
      });
    };

    const initQrcode = async () => {
      await nextTick();
      const el = unref(wrapRef);
      if (!el) return;
      const options = cloneDeep(props.options || {});
      if (props.tag === "canvas") {
        options.errorCorrectionLevel =
          options.errorCorrectionLevel ||
          getErrorCorrectionLevel(unref(renderText));
        const _width: number = await getOriginWidth(unref(renderText), options);
        options.scale =
          props.width === 0 ? undefined : (props.width / _width) * 4;
        const canvasRef: any = await toCanvas(
          el as HTMLCanvasElement,
          unref(renderText),
          options
        );
        if (props.logo) {
          const url = await createLogoCode(canvasRef);
          emit("done", url);
        } else {
          emit("done", canvasRef?.toDataURL?.() ?? "");
        }
        loading.value = false;
      } else {
        const url = await (toDataURL as any)(renderText.value, {
          errorCorrectionLevel: "H",
          width: props.width,
          ...options
        });
        (el as HTMLImageElement).src = url as string;
        emit("done", url);
        loading.value = false;
      }
    };

    watch(
      () => renderText.value,
      val => {
        if (!val) return;
        initQrcode().catch(() => {
          loading.value = false;
        });
      },
      { deep: true, immediate: true }
    );

    return () => (
      <div v-loading={unref(loading)} class="qrcode" style={unref(wrapStyle)}>
        {props.tag === "canvas" ? (
          <canvas ref={wrapRef} onClick={() => emit("click")} />
        ) : (
          <img ref={wrapRef} onClick={() => emit("click")} />
        )}
        {props.disabled && (
          <div
            class="qrcode--disabled"
            onClick={() => emit("disabled-click")}
          >
            <div>
              <svg
                class="qrcode__refresh"
                width="30"
                height="30"
                viewBox="0 0 1024 1024"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M784.512 230.272v-50.56a32 32 0 1 1 64 0v149.056a32 32 0 0 1-32 32H667.52a32 32 0 1 1 0-64h92.992A320 320 0 1 0 524.8 833.152a320 320 0 0 0 320-320h64a384 384 0 0 1-384 384 384 384 0 0 1-384-384 384 384 0 0 1 643.712-282.88z" />
              </svg>
              <div>{props.disabledText}</div>
            </div>
          </div>
        )}
      </div>
    );
  }
});
