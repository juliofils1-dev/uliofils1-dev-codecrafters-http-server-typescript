import type { RequestObject } from "./type";

export const CRLF = "\r\n";

export const notFoundResponse = (request: RequestObject): string => {
	return `HTTP/1.1 404 Not Found${CRLF}${CRLF}The requested resource was not found on this server.`;
};
