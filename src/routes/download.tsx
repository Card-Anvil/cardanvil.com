import { Box, Container, Heading, Stack, Text } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";
import { DesktopDownloads } from "@/components/DesktopDownloads";
import { DesktopFeatureGrid } from "@/components/DesktopFeatures";
import { CARD_ANVIL_DESKTOP } from "@/site-config";

export const Route = createFileRoute("/download")({
	component: Download,
	head: () => ({
		meta: [{ title: "Card Anvil · Download" }],
	}),
});

function Download() {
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
							Desktop app
						</Heading>
					</Stack>

					<DesktopDownloads product={CARD_ANVIL_DESKTOP} />
				</Stack>
			</Box>

			<Stack as="section" gap={4} mt={10}>
				<Heading as="h2" size="2xl">
					What the desktop app adds
				</Heading>
				<Text fontSize="md" color="fg.muted" m={0}>
					It makes the same cards as the web app, and can also:
				</Text>
				<DesktopFeatureGrid />
			</Stack>
		</Container>
	);
}
