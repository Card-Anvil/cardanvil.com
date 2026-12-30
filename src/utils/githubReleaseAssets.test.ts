import { describe, expect, it } from "vitest";
import {
	githubLatestReleaseApiUrl,
	parseGitHubRepoFromUrl,
	pickLinuxAsset,
	pickMacDmgAsset,
	pickWindowsNsisInstallerAsset,
} from "./githubReleaseAssets";

describe("parseGitHubRepoFromUrl", () => {
	it("parses owner and repo", () => {
		expect(
			parseGitHubRepoFromUrl("https://github.com/Card-Anvil/cardanvil.com"),
		).toEqual({ owner: "Card-Anvil", repo: "cardanvil.com" });
		expect(
			parseGitHubRepoFromUrl("https://github.com/Card-Anvil/cardanvil.com/"),
		).toEqual({ owner: "Card-Anvil", repo: "cardanvil.com" });
	});

	it("returns null for invalid URLs", () => {
		expect(parseGitHubRepoFromUrl("https://example.com/a/b")).toBeNull();
		expect(parseGitHubRepoFromUrl("not-a-url")).toBeNull();
	});
});

describe("githubLatestReleaseApiUrl", () => {
	it("encodes path segments", () => {
		expect(githubLatestReleaseApiUrl("Card-Anvil", "cardanvil.com")).toBe(
			"https://api.github.com/repos/Card-Anvil/cardanvil.com/releases/latest",
		);
	});
});

describe("pickWindowsNsisInstallerAsset", () => {
	const mk = (name: string) => ({
		name,
		browser_download_url: `https://example.com/${name}`,
	});

	it("matches Tauri NSIS suffix and optional prefix", () => {
		expect(
			pickWindowsNsisInstallerAsset(
				[mk("cardanvil_0.1.0_x64-setup.exe"), mk("other_9.9.9_x64-setup.exe")],
				"cardanvil_",
			)?.name,
		).toBe("cardanvil_0.1.0_x64-setup.exe");
	});

	it("falls back to any NSIS-like name when prefix misses", () => {
		expect(
			pickWindowsNsisInstallerAsset(
				[mk("myapp_2.0.0_x64-setup.exe")],
				"cardanvil_",
			)?.name,
		).toBe("myapp_2.0.0_x64-setup.exe");
	});

	it("returns null when no installer asset", () => {
		expect(
			pickWindowsNsisInstallerAsset(
				[mk("cardanvil_0.1.0_x64_en-US.msi")],
				"cardanvil_",
			),
		).toBeNull();
	});

	it("picks the installer from a real release", () => {
		expect(
			pickWindowsNsisInstallerAsset(v3_1_0.map(mk), "Card.Anvil_")?.name,
		).toBe("Card.Anvil_3.1.0_x64-setup.exe");
	});
});

describe("pickMacDmgAsset", () => {
	const mk = (name: string) => ({
		name,
		browser_download_url: `https://example.com/${name}`,
	});

	it("picks the DMG for each architecture", () => {
		const assets = v3_1_0.map(mk);
		expect(pickMacDmgAsset(assets, "aarch64", "Card.Anvil_")?.name).toBe(
			"Card.Anvil_3.1.0_aarch64.dmg",
		);
		expect(pickMacDmgAsset(assets, "x64", "Card.Anvil_")?.name).toBe(
			"Card.Anvil_3.1.0_x64.dmg",
		);
	});

	it("returns null for a release without macOS builds", () => {
		const v3_0_0 = [
			"Card.Anvil_3.0.0_x64-setup.exe",
			"Card.Anvil_3.0.0_x64-setup.exe.sig",
			"latest.json",
		];
		expect(
			pickMacDmgAsset(v3_0_0.map(mk), "aarch64", "Card.Anvil_"),
		).toBeNull();
	});
});

/** Asset names from the v3.1.0 release, including the updater bundles to ignore. */
const v3_1_0 = [
	"Card.Anvil_3.1.0_aarch64.dmg",
	"Card.Anvil_3.1.0_x64-setup.exe",
	"Card.Anvil_3.1.0_x64-setup.exe.sig",
	"Card.Anvil_3.1.0_x64.dmg",
	"Card.Anvil_aarch64.app.tar.gz",
	"Card.Anvil_aarch64.app.tar.gz.sig",
	"Card.Anvil_x64.app.tar.gz",
	"Card.Anvil_x64.app.tar.gz.sig",
	"latest.json",
];

describe("Frame Studio's release", () => {
	// As release-frame-studio.yml publishes them, signatures and all.
	const assets = [
		"Frame.Studio-0.6.0-1.x86_64.rpm",
		"Frame.Studio-0.6.0-1.x86_64.rpm.sig",
		"Frame.Studio_0.6.0_aarch64.app.tar.gz",
		"Frame.Studio_0.6.0_aarch64.dmg",
		"Frame.Studio_0.6.0_amd64.AppImage",
		"Frame.Studio_0.6.0_amd64.AppImage.sig",
		"Frame.Studio_0.6.0_amd64.deb",
		"Frame.Studio_0.6.0_amd64.deb.sig",
		"Frame.Studio_0.6.0_x64-setup.exe",
		"Frame.Studio_0.6.0_x64-setup.exe.sig",
		"Frame.Studio_0.6.0_x64.dmg",
		"Frame.Studio_0.6.0_x64_en-US.msi",
		"latest.json",
	].map((name) => ({
		name,
		browser_download_url: `https://example.com/${name}`,
	}));
	const prefix = "Frame.Studio";

	it("finds the Windows installer and each Mac's DMG", () => {
		expect(pickWindowsNsisInstallerAsset(assets, prefix)?.name).toBe(
			"Frame.Studio_0.6.0_x64-setup.exe",
		);
		expect(pickMacDmgAsset(assets, "aarch64", prefix)?.name).toBe(
			"Frame.Studio_0.6.0_aarch64.dmg",
		);
		expect(pickMacDmgAsset(assets, "x64", prefix)?.name).toBe(
			"Frame.Studio_0.6.0_x64.dmg",
		);
	});

	it("finds each Linux package, never its signature", () => {
		expect(pickLinuxAsset(assets, "appimage", prefix)?.name).toBe(
			"Frame.Studio_0.6.0_amd64.AppImage",
		);
		expect(pickLinuxAsset(assets, "deb", prefix)?.name).toBe(
			"Frame.Studio_0.6.0_amd64.deb",
		);
		expect(pickLinuxAsset(assets, "rpm", prefix)?.name).toBe(
			"Frame.Studio-0.6.0-1.x86_64.rpm",
		);
	});

	it("has no Linux package where none was published", () => {
		expect(
			pickLinuxAsset(
				[{ name: "Card.Anvil_4.3.2_x64-setup.exe", browser_download_url: "" }],
				"appimage",
				"Card.Anvil_",
			),
		).toBeNull();
	});
});
