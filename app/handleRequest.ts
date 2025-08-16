import type { Socket } from "net";
import { CRLF, notFoundResponse } from "./constant";
import { getRoutes, postRoutes } from "./routes";
import type { RequestObject } from "./type";

export const handleRequest = (requestObject: RequestObject, socket: Socket) => {
	try {
		let response: string;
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
		socket.write(response + CRLF);
	} catch (error) {
		socket.write(notFoundResponse(requestObject) + CRLF);
	}
};
