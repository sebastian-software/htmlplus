import { hostStyles } from "./styles.js";
import { nativeFieldStyles } from "./native-field-styles.js";

export const fieldStyle = `${hostStyles}:host { min-width: 0; }:host([hidden]) { display: none; }${nativeFieldStyles(true)}`;
