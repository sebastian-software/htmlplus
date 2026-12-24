import { define } from "../define.js";
import { HPlusFileUpload, type FileRejectDetail } from "../file-upload.js";

export { HPlusFileUpload };
export { formatFileSize } from "../file-selection.js";
export type { FileRejection, FileRejectionReason } from "../file-selection.js";
export type { FileRejectDetail, FileUploadI18n, FileUploadText } from "../file-upload.js";

define("hplus-file-upload", HPlusFileUpload);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-file-upload": HPlusFileUpload;
  }
  interface HTMLElementEventMap {
    filereject: CustomEvent<FileRejectDetail>;
  }
}
