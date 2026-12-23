import assert from "node:assert/strict";
import { test } from "node:test";
import { claudeAccountEnv, inspectClaudeAccount } from "../src/agent/claude-code/account.ts";

test("the account environment drops every override of the signed-in plan and keeps the plan token", (t) => {
	const overrides = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_OAUTH_TOKEN", "ANTHROPIC_BASE_URL", "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX"];
	const names = [...overrides, "CLAUDE_CODE_OAUTH_TOKEN"];
	const saved = names.map((name) => [name, process.env[name]] as const);
	t.after(() => {
		for (const [name, value] of saved) {
			if (value === undefined) delete process.env[name]; else process.env[name] = value;
		}
	});
	for (const name of names) process.env[name] = "synthetic";
	const env = claudeAccountEnv();
	for (const name of overrides) assert.equal(env[name], undefined, name);
	assert.equal(env.CLAUDE_CODE_OAUTH_TOKEN, "synthetic");
	assert.equal(process.env.ANTHROPIC_API_KEY, "synthetic", "other providers keep their key");
});

test("reports the signed-in account and plan", async () => {
	const output = JSON.stringify({ loggedIn: true, authMethod: "claude.ai", email: "learner@example.com", subscriptionType: "pro", orgId: "not-exposed" });
	assert.deepEqual(await inspectClaudeAccount("/fake/claude", async () => output), {
		signedIn: true, method: "claude.ai", email: "learner@example.com", plan: "pro",
	});
});

test("signed out is distinct from an unreadable answer", async () => {
	assert.deepEqual(await inspectClaudeAccount("/fake/claude", async () => '{"loggedIn":false}'), {
		signedIn: false, method: null, email: null, plan: null,
	});
	for (const output of ["", "not json", "null", "{}"]) assert.equal(await inspectClaudeAccount("/fake/claude", async () => output), null);
	assert.equal(await inspectClaudeAccount("/fake/claude", async () => { throw new Error("timeout"); }), null);
});
