import { Box, Heading, SimpleGrid, Text } from "@chakra-ui/react";

/**
 * What the desktop app does that the web app can't. Kept in step with the
 * app's own help ("What does the desktop app do that the web app can't?" in
 * Card Anvil's `HowItWorksDialog.tsx`).
 */
export const DESKTOP_FEATURES: readonly {
	title: string;
	description: string;
}[] = [
	{
		title: "Print to PDF",
		description:
			"Send finished cards to a PDF generator such as Print My Proxy, which lays them out on pages for printing.",
	},
	{
		title: "Print-quality art",
		description:
			"Paste card names and get high-resolution art from MTG Pics, not Scryfall's images, which are too small to print well.",
	},
	{
		title: "Works offline",
		description:
			"A local copy of card data and set symbols, kept up to date in the background, takes over whenever you lose your connection.",
	},
	{
		title: "Upscale with Gigapixel",
		description:
			"Upscale art on your own computer through your copy of Topaz Gigapixel, with no cloud service and no API key.",
	},
	{
		title: "Describe to select",
		description:
			"Type what to select in Art Tools, such as “dragon”, and SAM 3 finds it in the art on your own graphics card.",
	},
	{
		title: "Faster batch exports",
		description:
			"Cards save straight to a folder, one file each instead of a ZIP, with extra workers and video memory sized to your graphics card.",
	},
	{
		title: "Frames in one click",
		description:
			"Install a frame from the gallery in one click or by double-clicking its file. Frame authors can link a folder and watch a frame update as they save.",
	},
	{
		title: "Art from MTG Art Seeker",
		description:
			"Its Send to Card Anvil button hands the art it downloaded straight to the app.",
	},
	{
		title: "Your folders and fonts",
		description:
			"File pickers open in your art and output folders, and every font installed on your computer is available.",
	},
];

/** The desktop app's features, as a grid of cards. */
export function DesktopFeatureGrid() {
	return <FeatureGrid features={DESKTOP_FEATURES} />;
}

/**
 * Features, as a grid of cards: three across on a wide screen, or two where that leaves none on
 * a row of its own.
 */
export function FeatureGrid({
	features,
}: {
	features: readonly { title: string; description: string }[];
}) {
	const across = features.length % 3 !== 0 && features.length % 2 === 0 ? 2 : 3;
	return (
		<SimpleGrid columns={{ base: 1, sm: 2, lg: across }} gap={4}>
			{features.map(({ title, description }) => (
				<Box
					key={title}
					p={5}
					rounded="2xl"
					borderWidth="1px"
					borderColor="border"
					bg="bg.subtle"
				>
					<Heading as="h3" size="sm" mb={2}>
						{title}
					</Heading>
					<Text fontSize="sm" color="fg.muted" m={0}>
						{description}
					</Text>
				</Box>
			))}
		</SimpleGrid>
	);
}
