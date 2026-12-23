export const CLAUDE_CODE_PROVIDER = "claude-code";

/** Fixed supported CLI aliases, not account-specific model discovery. */
export const CLAUDE_CODE_MODEL_ALIASES = [
	{ id: "opus", name: "Claude Opus" },
	{ id: "sonnet", name: "Claude Sonnet" },
	{ id: "haiku", name: "Claude Haiku" },
	{ id: "fable", name: "Claude Fable" },
] as const;

/** What the CLI reports about its own sign-in. Never a quota or model-access verdict. */
export interface ClaudeCodeAccount {
	signedIn: boolean;
	method: string | null;
	email: string | null;
	plan: string | null;
}

/** The CLI's method for a Claude plan; any other method is billed elsewhere. */
export const CLAUDE_ACCOUNT_METHOD = "claude.ai";

export interface ClaudeCodeStatus {
	state: "not-found" | "meets-minimum" | "update-required" | "version-unchecked";
	version: string | null;
	minimumVersion: string;
	account?: ClaudeCodeAccount | null;
}

// --permission-prompts none was added in 2.1.259. This is not an official
// minimum-version/stability contract for claudecode/toolUseId; admission fails closed.
export const CLAUDE_CODE_MINIMUM_VERSION = "2.1.259";
