import * as fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import type { HttpService } from "@nestjs/axios";
import type FileService from "src/file/file.service";
import type FileManagerService from "src/file-manager/file-manager.service";
import { StreamService } from "./stream.service";

// These tests only exercise the direct-stream path: no database or search
// engine is needed, so every collaborator is a stub.
vi.mock("src/file/file.service", () => ({ default: class FileService {} }));
vi.mock("src/file-manager/file-manager.service", () => ({
	default: class FileManagerService {},
}));
vi.mock("src/file/file.exceptions", () => ({
	SourceFileNotFoundException: class SourceFileNotFoundException extends Error {},
}));

const buildResponse = () => {
	const res: any = new PassThrough();
	res.set = vi.fn();
	res.status = vi.fn(() => res);
	return res;
};

describe("Stream Service (direct streaming)", () => {
	let streamService: StreamService;
	let dir: string;
	let file: string;

	beforeAll(() => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), "meelo-stream-"));
		file = path.join(dir, "song.txt");
		fs.writeFileSync(file, "0123456789");
		streamService = new StreamService(
			{} as FileService,
			{ fileExists: () => true } as unknown as FileManagerService,
			{ axiosRef: {} } as unknown as HttpService,
		);
	});

	afterAll(() => {
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it("should stream the requested byte range", async () => {
		const res = buildResponse();
		const chunks: Buffer[] = [];
		res.on("data", (c: Buffer) => chunks.push(c));
		const done = new Promise((resolve) => res.on("end", resolve));

		await streamService._directStreamFile(file, res, {
			headers: { range: "bytes=2-5" },
		});
		await done;
		expect(Buffer.concat(chunks).toString()).toBe("2345");
	});

	it("should not throw an unhandled error when the read stream fails", async () => {
		const res = buildResponse();
		const unhandled = vi.fn();
		process.on("uncaughtException", unhandled);
		// A directory exists but cannot be read: the stream emits EISDIR
		// asynchronously, after _directStreamFile has returned.
		await streamService._directStreamFile(dir, res, { headers: {} });
		await new Promise((resolve) => setTimeout(resolve, 100));
		process.off("uncaughtException", unhandled);
		expect(unhandled).not.toHaveBeenCalled();
		expect(res.destroyed).toBe(true);
	});

	it("should answer 500 on an invalid byte range instead of hanging", async () => {
		const res = buildResponse();
		const end = vi.spyOn(res, "end");

		await streamService._directStreamFile(file, res, {
			headers: { range: "bytes=7-2" },
		});
		expect(res.status).toHaveBeenLastCalledWith(500);
		expect(end).toHaveBeenCalled();
	});
});
