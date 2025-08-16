import * as net from "net";

import { getRequestObject } from "./utils";
import { handleRequest } from "./handleRequest";

const server = net.createServer((socket) => {
	socket.on("data", (data) => {
		// Convert the incoming data buffer to a string
		const request = data.toString();
		// Parse the raw request data into a structured object
		const requestObject = getRequestObject(request);
		// Handle the request and send a response
		handleRequest(requestObject, socket);
	});
	socket.on("close", () => {
		socket.end();
	});
});

server.listen(4221, "localhost");
