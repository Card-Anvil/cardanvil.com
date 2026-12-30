import { Box, Container, Heading, Link, Stack, Text } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";
import { DesktopDownloads } from "@/components/DesktopDownloads";
import { FeatureGrid } from "@/components/DesktopFeatures";
import { FRAME_STUDIO_DESKTOP, FRAME_STUDIO_REPO_URL } from "@/site-config";

export const Route = createFileRoute("/frame-studio")({
	component: FrameStudio,
	head: () => ({
		meta: [{ title: "Frame Studio · Download" }],
	}),
});

/** What Frame Studio does, kept in step with the frames repository's README. */
const FRAME_STUDIO_FEATURES: readonly {
	title: string;
	description: string;
}[] = [
	{
		title: "Start a frames repository",
		description:
			"Sign in with GitHub and Frame Studio makes a repository for your frames, with an example frame that shows every layout and option to start from.",
	},
	{
		title: "Design over the real art",
		description:
			"Every box is drawn over the frame's own art. Drag or resize one and Frame Studio rewrites just that number in your source.",
	},
	{
		title: "See it in Card Anvil",
		description:
			"Preview in Card Anvil links your frames to the desktop app, and the frame updates there as you save.",
	},
	{
		title: "Publish to the gallery",
		description:
			"Release your frames as files anyone can install, then list them in Card Anvil's Frame Gallery.",
	},
];

function FrameStudio() {
	return (
		<Container maxW="6xl" py={{ base: 8, md: 12 }} px={4}>
			<Box
				p={{ base: 6, md: 8 }}
				rounded="2xl"
				borderWidth="1px"
				borderColor="border"
				bg="bg.subtle"
			>
				<Stack gap={6}>
					<Stack gap={2}>
						<Text
							fontSize="sm"
							fontWeight="semibold"
							color="cyan.fg"
							textTransform="uppercase"
							letterSpacing="wide"
						>
							Download
						</Text>
						<Heading as="h1" size="3xl" fontWeight="bold">
							Frame Studio
						</Heading>
						<Text fontSize="lg" color="fg.muted" m={0}>
							Make your own card frames for Card Anvil, and share them in its
							Frame Gallery.
						</Text>
					</Stack>

					<DesktopDownloads product={FRAME_STUDIO_DESKTOP} />
				</Stack>
			</Box>

			<Stack as="section" gap={4} mt={10}>
				<Heading as="h2" size="2xl">
					What Frame Studio does
				</Heading>
				<FeatureGrid features={FRAME_STUDIO_FEATURES} />
				<Text fontSize="sm" color="fg.muted" m={0}>
					Frames are made with the open-source{" "}
					<Link href={FRAME_STUDIO_REPO_URL} target="_blank" rel="noreferrer">
						frame kit
					</Link>
					, which documents everything a frame can do.
				</Text>
			</Stack>
		</Container>
	);
}
