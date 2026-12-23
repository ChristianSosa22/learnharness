import { claudeCodeInstallationResponse } from "@/src/server";

/** Installation, version, and the CLI-reported account; never makes a model request. */
export async function GET(request: Request) {
	return claudeCodeInstallationResponse(request);
}
