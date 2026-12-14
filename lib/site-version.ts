import "server-only";
import { version } from "../package.json";

const branch = process.env.PAESSED_BRANCH;
const label = branch && branch !== "main" ? branch : `v${version}`;
export const siteVersion = [label, process.env.PAESSED_REVISION].filter(Boolean).join(" · ");
