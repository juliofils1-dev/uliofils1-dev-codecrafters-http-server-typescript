import * as net from "net";
import fs from "fs";

import { CRLF, notFoundResponse } from "./constant";
import type { RouteHandler } from "./type";

const server = net.createServer((socket) => {
	socket.on("data", (data) => {
		const request = data.toString();
		console.log("Received request:", request);
		const requestObject = getRequestObject(request);
		let response: string;

		try {
			switch (requestObject.method) {
				case "GET":
					response = getRoutes[requestObject.path[0]](requestObject) || notFoundResponse(requestObject);
					break;
				default:
					response = notFoundResponse(requestObject);
			}
			socket.write(response + CRLF);
		} catch (error) {
			socket.write(notFoundResponse(requestObject) + CRLF);
		}
	});

	socket.on("close", () => {
		socket.end();
	});
});

server.listen(4221, "localhost");

// Helper function to parse the request string into an object
function getRequestObject(request: string) {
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
}

const getRoutes: Record<string, RouteHandler> = {
	"": () => `HTTP/1.1 200 OK${CRLF}${CRLF}Welcome to the home page!`,
	"user-agent": (request) => {
		const userAgent = request.headers["User-Agent"];
		return `HTTP/1.1 200 OK${CRLF}${CRLF}Your User-Agent is: ${userAgent}`;
	},
	echo: (req) => `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: ${req.path.slice(1).join("/").length}${CRLF}${CRLF}${req.path.slice(1).join("/")}`,
	files: (request) => {
		const fileName = request.path[1];
		if (!fileName) return notFoundResponse(request);
		const [_, absPath] = process.argv.slice(2);
		const filePath = `${absPath}/${fileName}`;
		try {
			const fileContent = fs.readFileSync(filePath);
			return `HTTP/1.1 200 OK${CRLF}${CRLF}${fileContent}`;
		} catch (error) {
			return notFoundResponse(request);
		}
	},
};
