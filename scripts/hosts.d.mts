export function parseHostsFile(content: string): string[];
export function isHostAllowed(hostHeader: string | undefined, rules: string[]): boolean;
export function loadAllowedHosts(filePath: string): string[];
export function buildForbiddenHostHtml(hostHeader: string | undefined): string;
