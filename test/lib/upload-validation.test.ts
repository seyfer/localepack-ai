import {
  isYamlFile,
  MAX_UPLOAD_SIZE_BYTES,
  validateFileContent,
  validateFileExtension,
  validateFileSize,
  validateJsonText,
  validateUploadPayload,
  validateYamlText,
} from "@/lib/upload-validation";
import { describe, expect, it } from "vitest";

describe("upload validation", () => {
  it("flags invalid file extensions", () => {
    expect(validateFileExtension("strings.txt")).toBe("INVALID_EXTENSION");
    expect(validateFileExtension("strings.json")).toBeNull();
  });

  it("flags oversized files", () => {
    expect(validateFileSize(MAX_UPLOAD_SIZE_BYTES + 1)).toBe("FILE_TOO_LARGE");
    expect(validateFileSize(MAX_UPLOAD_SIZE_BYTES)).toBeNull();
  });

  it("flags invalid JSON text", () => {
    expect(validateJsonText("{bad-json}")).toBe("INVALID_JSON");
    expect(validateJsonText('{"valid":true}')).toBeNull();
  });

  it("validates payloads end-to-end", () => {
    expect(
      validateUploadPayload({
        name: "strings.txt",
        size: 10,
        text: "{}",
      }),
    ).toBe("INVALID_EXTENSION");

    expect(
      validateUploadPayload({
        name: "strings.json",
        size: MAX_UPLOAD_SIZE_BYTES + 10,
        text: "{}",
      }),
    ).toBe("FILE_TOO_LARGE");

    expect(
      validateUploadPayload({
        name: "strings.json",
        size: 10,
        text: "{bad}",
      }),
    ).toBe("INVALID_JSON");

    expect(
      validateUploadPayload({
        name: "strings.json",
        size: 10,
        text: '{"ok":true}',
      }),
    ).toBeNull();
  });

  it("isYamlFile correctly identifies YAML extensions", () => {
    expect(isYamlFile("locale.yaml")).toBe(true);
    expect(isYamlFile("locale.yml")).toBe(true);
    expect(isYamlFile("locale.YAML")).toBe(true);
    expect(isYamlFile("locale.YML")).toBe(true);
    expect(isYamlFile("locale.json")).toBe(false);
    expect(isYamlFile("locale.txt")).toBe(false);
  });

  it("validateFileExtension allows YAML when allowYaml is true", () => {
    expect(validateFileExtension("locale.yaml", true)).toBeNull();
    expect(validateFileExtension("locale.yml", true)).toBeNull();
    expect(validateFileExtension("locale.json", true)).toBeNull();
    expect(validateFileExtension("locale.txt", true)).toBe("INVALID_EXTENSION");
  });

  it("validateFileExtension rejects YAML when allowYaml is false (default)", () => {
    expect(validateFileExtension("locale.yaml")).toBe("INVALID_EXTENSION");
    expect(validateFileExtension("locale.yml")).toBe("INVALID_EXTENSION");
    expect(validateFileExtension("locale.json")).toBeNull();
  });

  it("validateYamlText accepts valid YAML", () => {
    expect(validateYamlText("greeting: Hello\nfarewell: Goodbye\n")).toBeNull();
    expect(validateYamlText("message:\n  hello: world\n")).toBeNull();
  });

  it("validateYamlText rejects invalid YAML", () => {
    expect(validateYamlText("{ broken: yaml: [}")).toBe("INVALID_JSON");
  });

  it("validateYamlText rejects non-object YAML", () => {
    expect(validateYamlText("- item1\n- item2\n")).toBe("INVALID_JSON");
    expect(validateYamlText("just a string")).toBe("INVALID_JSON");
  });

  it("validateFileContent dispatches to correct validator based on extension", () => {
    expect(validateFileContent('{"valid": true}', "file.json")).toBeNull();
    expect(validateFileContent("{bad}", "file.json")).toBe("INVALID_JSON");
    expect(validateFileContent("greeting: Hello\n", "file.yaml")).toBeNull();
    expect(validateFileContent("greeting: Hello\n", "file.yml")).toBeNull();
    expect(validateFileContent("{ broken: [}", "file.yaml")).toBe("INVALID_JSON");
  });
});
