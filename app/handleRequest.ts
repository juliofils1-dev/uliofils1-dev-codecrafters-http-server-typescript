import type { Socket } from "net";
import { CRLF, notFoundResponse } from "./constant";
import { getRoutes, postRoutes } from "./routes";
import type { RequestObject } from "./type";

export const handleRequest = (requestObject: RequestObject, socket: Socket) => {
	try {
		let response: string | { headers: string; body: Buffer };
		switch (requestObject.method) {
			case "GET":
				response = getRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				break;
			case "POST":
				response = postRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
				break;
			default:
				response = notFoundResponse(requestObject);
		}

		if (typeof response === "string") {
			socket.write(response + CRLF);
		} else {
			// Handle binary response
			socket.write(response.headers);
			socket.write(response.body);
		}
	} catch (error) {
		socket.write(notFoundResponse(requestObject) + CRLF);
	}
};
