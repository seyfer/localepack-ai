import * as yaml from "js-yaml";

export const MAX_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024;

export type UploadValidationError = "INVALID_EXTENSION" | "FILE_TOO_LARGE" | "INVALID_JSON";

const JSON_EXTENSIONS = [".json"];
const YAML_EXTENSIONS = [".yaml", ".yml"];
const ALL_EXTENSIONS = [...JSON_EXTENSIONS, ...YAML_EXTENSIONS];

export function isYamlFile(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return YAML_EXTENSIONS.some(ext => lower.endsWith(ext));
}

export const validateFileExtension = (
  fileName: string,
  allowYaml = false,
): UploadValidationError | null => {
  const lower = fileName.toLowerCase();
  const extensions = allowYaml ? ALL_EXTENSIONS : JSON_EXTENSIONS;
  if (!extensions.some(ext => lower.endsWith(ext))) {
    return "INVALID_EXTENSION";
  }
  return null;
};

export const validateFileSize = (fileSize: number): UploadValidationError | null => {
  if (fileSize > MAX_UPLOAD_SIZE_BYTES) {
    return "FILE_TOO_LARGE";
  }
  return null;
};

export const validateJsonText = (text: string): UploadValidationError | null => {
  try {
    JSON.parse(text);
    return null;
  } catch {
    return "INVALID_JSON";
  }
};

export const validateYamlText = (text: string): UploadValidationError | null => {
  try {
    const parsed = yaml.load(text);
    if (typeof parsed !== "object" || Array.isArray(parsed) || parsed === null) {
      return "INVALID_JSON";
    }
    return null;
  } catch {
    return "INVALID_JSON";
  }
};

export const validateFileContent = (
  text: string,
  fileName: string,
): UploadValidationError | null => {
  return isYamlFile(fileName) ? validateYamlText(text) : validateJsonText(text);
};

export const validateUploadPayload = ({
  name,
  size,
  text,
}: {
  name: string;
  size: number;
  text: string;
}): UploadValidationError | null => {
  return validateFileExtension(name) ?? validateFileSize(size) ?? validateJsonText(text);
};
