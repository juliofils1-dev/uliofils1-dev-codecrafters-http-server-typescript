import { CRLF } from "./constant";

// Helper function to parse the request string into an object
export const getRequestObject = (request: string) => {
	const [_, body] = request.split(CRLF + CRLF);

	const [requestLine, ...headerLines] = _.split(CRLF);
	const [method, fullPath, protocol] = requestLine.split(" ");
	let path = fullPath.split("/").filter(Boolean);
	// if the request is / the array will be empty
	path[0] = path?.[0] ?? "";
	const headersObject: Record<string, string> = {};

	headerLines.reduce((acc, line) => {
		const [key, value] = line.split(": ");
		acc[key] = value;
		return acc;
	}, headersObject);
	return { method, path, protocol, headers: headersObject, body };
};
