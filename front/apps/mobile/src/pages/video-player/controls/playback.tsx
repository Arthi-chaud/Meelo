import { useAtomValue, useSetAtom } from "jotai";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { ForwardIcon, PauseIcon, PlayIcon, RewindIcon } from "@/ui/icons";
import { useQueryClient } from "~/api";
import {
	isBufferingAtom,
	isPlayingAtom,
	pauseAtom,
	playAtom,
	rewindTrackAtom,
	skipTrackAtom,
} from "~/components/player/state";
import { Icon } from "~/primitives/icon";
import { Pressable } from "~/primitives/pressable";

export const PlaybackControls = () => {
	const isPlaying = useAtomValue(isPlayingAtom);
	const play = useSetAtom(playAtom);
	const skip = useSetAtom(skipTrackAtom);
	const rewind = useSetAtom(rewindTrackAtom);
	const isBuffering = useAtomValue(isBufferingAtom);
	const pause = useSetAtom(pauseAtom);
	const queryClient = useQueryClient();

	return (
		<View style={[styles.root]}>
			<View style={[styles.button, styles.smallButton]}>
				<Pressable onPress={rewind}>
					<Icon
						icon={RewindIcon}
						style={styles.smallIcon}
						variant="Bold"
					/>
				</Pressable>
			</View>
			<View style={[styles.button, styles.largeButton]}>
				<Pressable
					onPress={isPlaying ? pause : play}
					disabled={isBuffering}
				>
					<Icon
						icon={isPlaying ? PauseIcon : PlayIcon}
						style={[
							styles.icon,
							styles.largeIcon,
							{
								opacity: isBuffering ? 0.8 : 1,
							},
						]}
						variant="Bold"
					/>
				</Pressable>
			</View>

			<View style={[styles.button, styles.smallButton]}>
				<Pressable onPress={() => skip(queryClient)}>
					<Icon
						icon={ForwardIcon}
						style={[styles.icon, styles.smallIcon]}
						variant="Bold"
					/>
				</Pressable>
			</View>
		</View>
	);
};

const styles = StyleSheet.create((theme) => ({
	root: {
		flexDirection: "row",
		justifyContent: "center",
		gap: theme.gap(5),
	},
	icon: {
		color: "white",
	},
	largeIcon: { size: 36 } as any,
	smallIcon: { size: 24 } as any,
	button: {
		justifyContent: "center",
		backgroundColor: `${theme.colors.background}55`,
		borderRadius: theme.borderRadius,
		overflow: "hidden",
	},
	largeButton: {
		padding: theme.gap(0.5),
	},
	smallButton: {
		padding: theme.gap(0),
	},
}));
