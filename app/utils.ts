import { CRLF } from "./constant";

export const getRequestObject = (request: string) => {
	const [_, body] = request.split(CRLF + CRLF);

	const [requestLine, ...headerLines] = request.split(CRLF);
	const [method, fullPath, protocol] = requestLine.split(" ");
	let path = fullPath.split("/").filter(Boolean);
	path[0] = path?.[0] ?? "";

	const headersObject: Record<string, string> = {};
	headerLines.reduce((acc, line) => {
		const [key, value] = line.split(": ");
		acc[key] = value;
		return acc;
	}, headersObject);

	// For POST requests, we need to handle Content-Length properly
	let finalBody = body || "";
	if (method === "POST" && headersObject["Content-Length"]) {
		const contentLength = parseInt(headersObject["Content-Length"]);
		if (body && body.length >= contentLength) {
			finalBody = body.substring(0, contentLength);
		}
	}

	return { method, path, protocol, headers: headersObject, body: finalBody };
};
