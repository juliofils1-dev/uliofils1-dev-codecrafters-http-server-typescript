import type { Socket } from "net";
import { CRLF, notFoundResponse } from "./constant";
import { getRoutes, postRoutes } from "./routes";
import type { RequestObject } from "./type";

export const handleRequest = (requestObject: RequestObject, socket: Socket): boolean => {
	try {
		switch (requestObject.method) {
			case "GET":
				const getResponse = getRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				if (typeof getResponse === "string") {
					socket.write(getResponse);
				} else {
					// Handle gzip response: write headers and body separately
					socket.write(getResponse.headers);
					socket.write(getResponse.body);
				}
				break;
			case "POST":
				const postResponse = postRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				if (typeof postResponse === "string") {
					socket.write(postResponse);
				} else {
					// Handle gzip response: write headers and body separately
					socket.write(postResponse.headers);
					socket.write(postResponse.body);
				}
				break;
			default:
				socket.write(notFoundResponse(requestObject));
		}

		// Check if client wants to close the connection
		const shouldClose = requestObject.headers["Connection"] === "close";

		return shouldClose;
	} catch (error) {
		socket.write(notFoundResponse(requestObject));
		return true; // Close on error
	}
};
