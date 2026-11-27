import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';

export function extractEdgeCountryCode(headers?: IncomingHttpHeaders | Record<string, string | string[] | undefined>): string | null;

export function handleGeoRequest(req: IncomingMessage, res: ServerResponse): void;
