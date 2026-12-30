/**
 * Central URLs for the marketing site.
 *
 * The download pages resolve their installers at runtime via GitHub’s `releases/latest` API (no
 * hardcoded version). Each desktop app is described by a `DesktopProduct`: the repository its
 * releases come from, and the Tauri `productName` its asset names start with.
 */
export const SITE_ORIGIN = "https://cardanvil.com";

export const WEB_APP_ORIGIN = "https://cardanvil.app";

export const FEEDBACK_ORIGIN = "https://feedback.cardanvil.com";

/** Public repository whose Releases publish the desktop installers. */
export const GITHUB_REPO_URL = "https://github.com/Card-Anvil/cardanvil.com";

export const githubReleasesUrl = `${GITHUB_REPO_URL.replace(/\/$/, "")}/releases`;

/**
 * Frame Studio ships from the frames repository. Its `releases/latest` is always Frame Studio’s:
 * frame-kit is released there too, but with `--latest=false`.
 */
export const FRAME_STUDIO_REPO_URL = "https://github.com/Card-Anvil/frames";

/** Only Frame Studio’s releases, not frame-kit’s, which share the repository. */
export const frameStudioReleasesUrl = `${FRAME_STUDIO_REPO_URL}/releases?q=%22Frame+Studio%22`;

/** A desktop app the site offers downloads of. */
export type DesktopProduct = {
	/** As it is shown, and as macOS names it when asking to approve it. */
	name: string;
	/** The GitHub repository whose latest release holds its installers. */
	repoUrl: string;
	/** Where its releases, and their notes, are listed. */
	releasesUrl: string;
	/**
	 * What its asset names start with. Tauri names bundles `{productName}_{version}_…` (an
	 * `.rpm` uses `-`), and GitHub replaces a space in the `productName` with a dot on upload.
	 */
	assetNamePrefix: string;
	/** Whether it ships Linux packages. */
	linux: boolean;
};

export const CARD_ANVIL_DESKTOP: DesktopProduct = {
	name: "Card Anvil",
	repoUrl: GITHUB_REPO_URL,
	releasesUrl: githubReleasesUrl,
	assetNamePrefix: "Card.Anvil_",
	linux: false,
};

export const FRAME_STUDIO_DESKTOP: DesktopProduct = {
	name: "Frame Studio",
	repoUrl: FRAME_STUDIO_REPO_URL,
	releasesUrl: frameStudioReleasesUrl,
	assetNamePrefix: "Frame.Studio",
	linux: true,
};

/** The Windows download’s label. */
export const WINDOWS_INSTALLER_LABEL = "Windows installer (64-bit)";

/** The macOS downloads’ labels: one DMG per architecture. */
export const MAC_INSTALLER_LABELS = {
	aarch64: "macOS — Apple Silicon (M1 and later)",
	x64: "macOS — Intel",
} as const;

/** The Linux downloads’ labels, by package. */
export const LINUX_PACKAGE_LABELS = {
	appimage: "AppImage (any distribution)",
	deb: ".deb (Debian, Ubuntu)",
	rpm: ".rpm (Fedora, openSUSE)",
} as const;
