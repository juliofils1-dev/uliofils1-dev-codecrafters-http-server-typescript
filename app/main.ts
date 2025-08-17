import * as net from "net";
import { getRequestObject } from "./utils";
import { handleRequest } from "./handleRequest";
import { CRLF } from "./constant";

const server = net.createServer((socket) => {
	let buffer = ""; // Buffer to accumulate incoming data

	socket.on("data", (data) => {
		// Add new data to the buffer
		buffer += data.toString();

		// Process all complete requests in the buffer
		while (true) {
			const requestEnd = buffer.indexOf(CRLF + CRLF);
			if (requestEnd === -1) break; // No complete request yet

			// Extract the request headers
			const requestHeaders = buffer.substring(0, requestEnd + 4);
			let remainingBuffer = buffer.substring(requestEnd + 4);

			// Parse headers to check if this is a POST request with a body
			const lines = requestHeaders.split(CRLF);
			const requestLine = lines[0];
			const method = requestLine.split(" ")[0];

			let completeRequest = requestHeaders;
			let requestLength = requestEnd + 4;

			if (method === "POST") {
				// Find Content-Length header
				const contentLengthHeader = lines.find((line) => line.startsWith("Content-Length:"));
				if (contentLengthHeader) {
					const contentLength = parseInt(contentLengthHeader.split(": ")[1]);

					// Check if we have the complete body
					if (remainingBuffer.length >= contentLength) {
						const requestBody = remainingBuffer.substring(0, contentLength);
						completeRequest = requestHeaders + requestBody;
						remainingBuffer = remainingBuffer.substring(contentLength);
						requestLength += contentLength;
					} else {
						// Body is incomplete, wait for more data
						break;
					}
				}
			}

			// Update buffer to remove the processed request
			buffer = remainingBuffer;

			const requestObject = getRequestObject(completeRequest);
			if (requestObject) {
				const shouldClose = handleRequest(requestObject, socket);

				// If the request indicates connection should close, break the loop
				if (shouldClose) {
					socket.end();
					return;
				}
			}
		}
	});

	socket.on("close", () => {
		socket.end();
	});
});

server.listen(4221, "localhost");
