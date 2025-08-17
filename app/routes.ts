import { CRLF, notFoundResponse } from "./constant";
import type { RouteHandler } from "./type";
import fs from "fs";
import { gzipSync } from "zlib";

export const getRoutes: Record<string, RouteHandler> = {
	"": () => `HTTP/1.1 200 OK${CRLF}${CRLF}Welcome to the home page!`,
	"user-agent": (request) => {
		const userAgent = request.headers["User-Agent"];
		return `HTTP/1.1 200 OK${CRLF}Content-Type: text/plain${CRLF}Content-Length: ${userAgent.length}${CRLF}${CRLF}${userAgent}`;
	},
	echo: (req) => {
		const echoStr = req.path.slice(1).join("/");
		const acceptEncoding = req.headers["Accept-Encoding"];

		console.log("Echo route called with:", { echoStr, acceptEncoding });

		if (acceptEncoding && acceptEncoding.includes("gzip")) {
			console.log("Gzip compression requested, compressing:", echoStr);
			// Compress the response with gzip
			const compressedData = gzipSync(echoStr);
			console.log("Compressed data length:", compressedData.length);
			const headers = `HTTP/1.1 200 OK${CRLF}Content-Type: text/plain${CRLF}Content-Encoding: gzip${CRLF}Content-Length: ${compressedData.length}${CRLF}${CRLF}`;
			return { headers, body: compressedData };
		} else {
			console.log("No gzip requested, returning uncompressed");
			// Return uncompressed response
			return `HTTP/1.1 200 OK${CRLF}Content-Type: text/plain${CRLF}Content-Length: ${echoStr.length}${CRLF}${CRLF}${echoStr}`;
		}
	},
	files: (request) => {
		const fileName = request.path[1];
		if (!fileName) return notFoundResponse(request);
		const [_, absPath] = process.argv.slice(2);
		const filePath = `${absPath}/${fileName}`;
		try {
			const fileContent = fs.readFileSync(filePath);
			return `HTTP/1.1 200 OK${CRLF}Content-Type: application/octet-stream${CRLF}Content-Length: ${fileContent?.length}${CRLF}${CRLF}${fileContent}`;
		} catch (error) {
			return notFoundResponse(request);
		}
	},
};

export const postRoutes: Record<string, RouteHandler> = {
	echo: (req) => `HTTP/1.1 200 OK${CRLF}Content-Type: text/plain${CRLF}Content-Length: ${req.body.length}${CRLF}${CRLF}${req.body}`,
	files: (request) => {
		const fileName = request.path[1];
		if (!fileName) return notFoundResponse(request);
		const [_, absPath] = process.argv.slice(2);
		const filePath = `${absPath}/${fileName}`;
		try {
			fs.writeFileSync(filePath, request.body);
			return `HTTP/1.1 201 Created${CRLF}Content-Type: text/plain${CRLF}Content-Length: ${fileName.length}${CRLF}${CRLF}${fileName}`;
		} catch (error) {
			return notFoundResponse(request);
		}
	},
};
