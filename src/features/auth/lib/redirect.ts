export const defaultWorkspace = "/app/contracts/new";

export function workspacePath(value: string | null) {
  return value && /^\/app(?:\/contracts(?:\/[a-z0-9-]+)?)?$/i.test(value)
    ? value
    : defaultWorkspace;
}
