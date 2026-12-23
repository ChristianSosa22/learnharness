import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import { externalCliEnv } from "../../core/auth-env.ts";
import type { ClaudeCodeAccount } from "../../core/contracts/claude-code.ts";

// Any of these outranks the signed-in Claude account and moves billing off its plan.
// CLAUDE_CODE_OAUTH_TOKEN is absent on purpose: `claude setup-token` issues it for a plan.
const ACCOUNT_OVERRIDES = [
	"ANTHROPIC_API_KEY",
	"ANTHROPIC_AUTH_TOKEN",
	"ANTHROPIC_OAUTH_TOKEN",
	"ANTHROPIC_BASE_URL",
	"CLAUDE_CODE_USE_BEDROCK",
	"CLAUDE_CODE_USE_VERTEX",
];

export function claudeAccountEnv(): NodeJS.ProcessEnv {
	const env = externalCliEnv();
	for (const name of ACCOUNT_OVERRIDES) delete env[name];
	return env;
}

export type ReadClaudeAuth = (binary: string) => Promise<string>;

const readClaudeAuth: ReadClaudeAuth = (binary) => new Promise((resolve, reject) => {
	execFile(binary, ["auth", "status", "--json"], {
		cwd: tmpdir(), env: claudeAccountEnv(), windowsHide: true,
		timeout: 15_000, killSignal: "SIGKILL", maxBuffer: 65_536,
	// A signed-out CLI exits non-zero but still prints its JSON.
	}, (error, stdout) => error && !stdout.trim() ? reject(error) : resolve(stdout));
});

const text = (value: unknown) => typeof value === "string" && value ? value : null;

/** Null means the CLI gave no usable answer, which is different from signed out. */
export async function inspectClaudeAccount(binary: string, readAuth: ReadClaudeAuth = readClaudeAuth): Promise<ClaudeCodeAccount | null> {
	try {
		const auth = JSON.parse(await readAuth(binary)) as Record<string, unknown> | null;
		if (typeof auth?.loggedIn !== "boolean") return null;
		return {
			signedIn: auth.loggedIn,
			method: text(auth.authMethod),
			email: text(auth.email),
			plan: text(auth.subscriptionType),
		};
	} catch {
		return null;
	}
}
