export type RequestObject = {
	method: string;
	path: string[];
	protocol: string;
	headers: Record<string, string>;
	body: string;
};

export type RouteHandler = (request: RequestObject) => string | { headers: string; body: Buffer<ArrayBufferLike> };
