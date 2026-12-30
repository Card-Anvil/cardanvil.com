import {
	Alert,
	Button,
	Code,
	Heading,
	Link,
	List,
	Stack,
	Strong,
	Tabs,
	Text,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import {
	type DesktopProduct,
	LINUX_PACKAGE_LABELS,
	MAC_INSTALLER_LABELS,
	WINDOWS_INSTALLER_LABEL,
} from "@/site-config";
import {
	fetchLatestReleaseAssets,
	type GithubReleaseAsset,
	type LinuxPackage,
	type MacArch,
	pickLinuxAsset,
	pickMacDmgAsset,
	pickWindowsNsisInstallerAsset,
} from "@/utils/githubReleaseAssets";
import {
	type DesktopOs,
	detectDesktopOs,
	detectMacArch,
} from "@/utils/platform";

type ReleaseState =
	| { status: "loading" }
	| { status: "ready"; assets: GithubReleaseAsset[] }
	| { status: "error"; message: string };

/** The assets of a repository’s latest release, fetched once the page is in a browser. */
function useLatestRelease(repoUrl: string): ReleaseState {
	const [release, setRelease] = useState<ReleaseState>({ status: "loading" });

	useEffect(() => {
		const ac = new AbortController();

		(async () => {
			try {
				const assets = await fetchLatestReleaseAssets(repoUrl, {
					signal: ac.signal,
				});
				if (ac.signal.aborted) return;
				if (!assets) {
					setRelease({
						status: "error",
						message: "Could not load the latest release from GitHub.",
					});
					return;
				}
				setRelease({ status: "ready", assets });
			} catch (e) {
				if (ac.signal.aborted) return;
				const message =
					e instanceof Error ? e.message : "Could not load release info.";
				setRelease({ status: "error", message });
			}
		})();

		return () => ac.abort();
	}, [repoUrl]);

	return release;
}

/** The tab a visitor sees first: their own OS where it is offered. */
function initialOs(product: DesktopProduct): DesktopOs {
	// Prerender runs in Node with no navigator, so the static HTML always shows Windows.
	if (typeof navigator === "undefined") return "windows";
	const detected = detectDesktopOs(navigator);
	if (detected === "linux" && !product.linux) return "windows";
	return detected ?? "windows";
}

/**
 * A desktop app’s downloads, one tab per OS, picked from its latest GitHub release: the
 * Windows installer, a DMG per Mac architecture, and Linux packages where it ships them.
 */
export function DesktopDownloads({ product }: { product: DesktopProduct }) {
	const release = useLatestRelease(product.repoUrl);
	const [os, setOs] = useState<DesktopOs>(() => initialOs(product));
	const [macArch, setMacArch] = useState<MacArch | null>(null);

	useEffect(() => {
		let ignore = false;
		detectMacArch(navigator).then((arch) => {
			if (!ignore) setMacArch(arch);
		});
		return () => {
			ignore = true;
		};
	}, []);

	return (
		<Stack gap={6}>
			<Tabs.Root
				value={os}
				onValueChange={(e) => setOs(e.value as DesktopOs)}
				colorPalette="cyan"
			>
				<Tabs.List>
					<Tabs.Trigger value="windows">Windows</Tabs.Trigger>
					<Tabs.Trigger value="macos">macOS</Tabs.Trigger>
					{product.linux && <Tabs.Trigger value="linux">Linux</Tabs.Trigger>}
				</Tabs.List>
				<Tabs.Content value="windows" pt={6}>
					<WindowsDownload product={product} release={release} />
				</Tabs.Content>
				<Tabs.Content value="macos" pt={6}>
					<MacDownload
						product={product}
						release={release}
						recommendedArch={macArch ?? "aarch64"}
					/>
				</Tabs.Content>
				{product.linux && (
					<Tabs.Content value="linux" pt={6}>
						<LinuxDownload product={product} release={release} />
					</Tabs.Content>
				)}
			</Tabs.Root>

			<Text fontSize="sm" color="fg.muted" m={0}>
				<Link href={product.releasesUrl} target="_blank" rel="noreferrer">
					All releases & release notes
				</Link>{" "}
				on GitHub — for older builds, checksums, or manual asset browsing.
			</Text>
		</Stack>
	);
}

type DownloadProps = { product: DesktopProduct; release: ReleaseState };

function WindowsDownload({ product, release }: DownloadProps) {
	if (release.status === "loading") {
		return (
			<Button colorPalette="cyan" size="lg" disabled>
				{WINDOWS_INSTALLER_LABEL} — loading…
			</Button>
		);
	}
	if (release.status === "error") {
		return <ReleasesFallback product={product} message={release.message} />;
	}

	const asset = pickWindowsNsisInstallerAsset(
		release.assets,
		product.assetNamePrefix,
	);
	if (!asset) {
		return (
			<ReleasesFallback
				product={product}
				message="No Windows installer was found on the latest GitHub release."
			/>
		);
	}
	return <AssetButton asset={asset} label={WINDOWS_INSTALLER_LABEL} />;
}

function MacDownload({
	product,
	release,
	recommendedArch,
}: DownloadProps & { recommendedArch: MacArch }) {
	const archs: MacArch[] =
		recommendedArch === "aarch64" ? ["aarch64", "x64"] : ["x64", "aarch64"];
	const { name } = product;

	return (
		<Stack gap={6}>
			<Stack gap={3} align="flex-start">
				<AssetButtons
					product={product}
					release={release}
					options={archs.map((arch) => ({
						key: arch,
						label: MAC_INSTALLER_LABELS[arch],
						pick: (assets) =>
							pickMacDmgAsset(assets, arch, product.assetNamePrefix),
					}))}
					missing="No macOS build was found on the latest GitHub release."
				/>
				<Text fontSize="sm" color="fg.muted" m={0}>
					Not sure which Mac you have? Open the Apple menu → About This Mac. A
					“Chip: Apple M…” line means Apple Silicon; “Processor: Intel” means
					Intel.
				</Text>
			</Stack>

			<Alert.Root status="info">
				<Alert.Indicator />
				<Alert.Content>
					<Alert.Title>macOS asks you to approve {name} once</Alert.Title>
					<Alert.Description>
						{name} isn’t notarized by Apple yet, so the first launch is blocked
						until you allow it in System Settings.
					</Alert.Description>
				</Alert.Content>
			</Alert.Root>

			<Stack gap={3}>
				<Heading as="h2" size="lg">
					Installing on macOS
				</Heading>
				<List.Root as="ol" gap={2} ps={5}>
					<List.Item>
						Open the downloaded <Strong>.dmg</Strong> and drag{" "}
						<Strong>{name}</Strong> into the <Strong>Applications</Strong>{" "}
						folder.
					</List.Item>
					<List.Item>
						Open {name} from Applications. macOS warns that it can’t verify the
						app — click <Strong>Done</Strong> (not Move to Trash).
					</List.Item>
					<List.Item>
						Open <Strong>System Settings → Privacy & Security</Strong> and
						scroll to the bottom. Next to “{name} was blocked to protect your
						Mac”, click <Strong>Open Anyway</Strong>.
					</List.Item>
					<List.Item>
						Confirm with <Strong>Open Anyway</Strong> and enter your password.
						From then on, {name} opens normally.
					</List.Item>
				</List.Root>
				<Text fontSize="sm" color="fg.muted" m={0}>
					On macOS 12 and earlier, the setting is under System Preferences →
					Security & Privacy → General.
				</Text>
			</Stack>
		</Stack>
	);
}

const LINUX_PACKAGES: LinuxPackage[] = ["appimage", "deb", "rpm"];

function LinuxDownload({ product, release }: DownloadProps) {
	return (
		<Stack gap={3} align="flex-start">
			<AssetButtons
				product={product}
				release={release}
				options={LINUX_PACKAGES.map((pkg) => ({
					key: pkg,
					label: LINUX_PACKAGE_LABELS[pkg],
					pick: (assets) =>
						pickLinuxAsset(assets, pkg, product.assetNamePrefix),
				}))}
				missing="No Linux build was found on the latest GitHub release."
			/>
			<Text fontSize="sm" color="fg.muted" m={0}>
				The AppImage runs on most distributions: make it executable with{" "}
				<Code>chmod +x</Code>, then open it. The .deb and .rpm install it like
				any other package. All three are for 64-bit Intel and AMD.
			</Text>
		</Stack>
	);
}

type AssetOption = {
	key: string;
	label: string;
	pick: (assets: GithubReleaseAsset[]) => GithubReleaseAsset | null;
};

/** A row of downloads, the first one recommended: those the release has. */
function AssetButtons({
	product,
	release,
	options,
	missing,
}: DownloadProps & { options: AssetOption[]; missing: string }) {
	if (release.status === "loading") {
		return (
			<Stack direction={{ base: "column", sm: "row" }} gap={3}>
				{options.map(({ key, label }, i) => (
					<Button
						key={key}
						colorPalette="cyan"
						size="lg"
						variant={i === 0 ? "solid" : "outline"}
						disabled
					>
						{label} — loading…
					</Button>
				))}
			</Stack>
		);
	}
	if (release.status === "error") {
		return <ReleasesFallback product={product} message={release.message} />;
	}

	const found = options.flatMap(({ label, pick }) => {
		const asset = pick(release.assets);
		return asset ? [{ label, asset }] : [];
	});
	if (found.length === 0) {
		return <ReleasesFallback product={product} message={missing} />;
	}
	return (
		<Stack direction={{ base: "column", sm: "row" }} gap={3}>
			{found.map(({ label, asset }, i) => (
				<AssetButton
					key={asset.name}
					asset={asset}
					label={label}
					variant={i === 0 ? "solid" : "outline"}
				/>
			))}
		</Stack>
	);
}

function AssetButton({
	asset,
	label,
	variant = "solid",
}: {
	asset: GithubReleaseAsset;
	label: string;
	variant?: "solid" | "outline";
}) {
	return (
		<Button asChild colorPalette="cyan" size="lg" variant={variant}>
			<a
				href={asset.browser_download_url}
				target="_blank"
				rel="noreferrer noopener"
			>
				{label}
			</a>
		</Button>
	);
}

function ReleasesFallback({
	product,
	message,
}: {
	product: DesktopProduct;
	message: string;
}) {
	return (
		<Stack gap={2} align="flex-start">
			<Text fontSize="sm" color="fg.muted" m={0}>
				{message}
			</Text>
			<Button asChild colorPalette="cyan" size="lg" variant="outline">
				<a href={product.releasesUrl} target="_blank" rel="noreferrer noopener">
					Browse releases on GitHub
				</a>
			</Button>
		</Stack>
	);
}
