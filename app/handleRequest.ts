import type { Socket } from "net";
import { CRLF, notFoundResponse } from "./constant";
import { getRoutes, postRoutes } from "./routes";
import type { RequestObject } from "./type";

export const handleRequest = (requestObject: RequestObject, socket: Socket): boolean => {
	try {
		// Check if client wants to close the connection
		const shouldClose = requestObject.headers["Connection"] === "close";

		switch (requestObject.method) {
			case "GET":
				const getResponse = getRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				if (typeof getResponse === "string") {
					const modifiedResponse = shouldClose ? addConnectionCloseHeader(getResponse) : getResponse;
					socket.write(modifiedResponse);
				} else {
					// Handle gzip response: write headers and body separately
					const modifiedHeaders = shouldClose ? addConnectionCloseHeader(getResponse.headers) : getResponse.headers;
					socket.write(modifiedHeaders);
					socket.write(getResponse.body);
				}
				break;
			case "POST":
				const postResponse = postRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				if (typeof postResponse === "string") {
					const modifiedResponse = shouldClose ? addConnectionCloseHeader(postResponse) : postResponse;
					socket.write(modifiedResponse);
				} else {
					// Handle gzip response: write headers and body separately
					const modifiedHeaders = shouldClose ? addConnectionCloseHeader(postResponse.headers) : postResponse.headers;
					socket.write(modifiedHeaders);
					socket.write(postResponse.body);
				}
				break;
			default:
				const modifiedNotFoundResponse = shouldClose ? addConnectionCloseHeader(notFoundResponse(requestObject)) : notFoundResponse(requestObject);
				socket.write(modifiedNotFoundResponse);
		}

		return shouldClose;
	} catch (error) {
		const modifiedErrorResponse = addConnectionCloseHeader(notFoundResponse(requestObject));
		socket.write(modifiedErrorResponse);
		return true; // Close on error
	}
};

// Helper function to add Connection: close header to responses
function addConnectionCloseHeader(response: string): string {
	// Find the position before the double CRLF (end of headers)
	const headerEnd = response.indexOf(CRLF + CRLF);
	if (headerEnd === -1) {
		// If no double CRLF found, just append the header
		return response.replace(CRLF + CRLF, `${CRLF}Connection: close${CRLF + CRLF}`);
	}

	// Insert Connection: close header before the double CRLF
	return response.substring(0, headerEnd) + `${CRLF}Connection: close` + response.substring(headerEnd);
}
