import { useAtomValue } from "jotai";
import { type RefObject, useEffect, useMemo } from "react";
import { AppState, View } from "react-native";
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import type { VideoPlayer, VideoViewRef } from "react-native-video";
import { getSong } from "@/api/queries";
import formatArtists from "@/utils/format-artists";
import { useQuery } from "~/api";
import { animations } from "~/theme";
import { currentTrackAtom } from "./state";

export const ColorBackground = () => {
	const currentTrack = useAtomValue(currentTrackAtom);
	const firstIllustrationColor = useMemo(
		() => currentTrack?.track.illustration?.colors.at(0) ?? undefined,
		[currentTrack],
	);
	const backgroundColorSV = useSharedValue("transparent");
	useEffect(() => {
		backgroundColorSV.value = withTiming(
			firstIllustrationColor ?? "transparent",
			animations.fades,
		);
	}, [firstIllustrationColor]);
	const backgroundStyle = useAnimatedStyle(
		() => ({ backgroundColor: backgroundColorSV.value }),
		[firstIllustrationColor],
	);
	return (
		<>
			<Animated.View style={[styles.colorBackground, backgroundStyle]} />
			<View style={styles.baseBackground} />
		</>
	);
};

const styles = StyleSheet.create((theme) => ({
	colorBackground: {
		...StyleSheet.absoluteFillObject,
		opacity: 0.3,
	},
	baseBackground: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: theme.colors.background,
		opacity: 0.3,
		zIndex: -1,
	},
}));
export const useFormattedArtistName = () => {
	const currentTrack = useAtomValue(currentTrackAtom);
	const { data: song } = useQuery(
		(songId) => getSong(songId, ["featuring"]),
		currentTrack?.featuring === undefined
			? (currentTrack?.track.songId ?? undefined)
			: undefined,
	);
	return useMemo(() => {
		if (!currentTrack) {
			return undefined;
		}
		return formatArtists(
			currentTrack.artist,
			currentTrack.featuring ?? song?.featuring,
		);
	}, [currentTrack, song]);
};

export const usePlayerPip = (
	ref: RefObject<VideoViewRef>,
	handle: VideoPlayer | null,
) => {
	useEffect(() => {
		const sub = AppState.addEventListener("change", (state) => {
			if (
				state === "background" &&
				ref.current?.canEnterPictureInPicture() &&
				handle?.isPlaying
			) {
				ref.current?.enterPictureInPicture();
			} else if (state === "active") {
				ref.current?.exitPictureInPicture();
			}
		});

		return () => sub.remove();
	}, []);
};
