import * as Device from "expo-device";
import { Stack, useRouter } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { setStatusBarHidden } from "expo-status-bar";
import { useAtom, useAtomValue } from "jotai";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import {
	SafeAreaView,
	useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { VideoView, type VideoViewRef } from "react-native-video";
import { videoPlayerAtom } from "~/components/player/context";
import { currentTrackAtom } from "~/components/player/state";
import { usePlayerPip } from "~/components/player/utils";
import { Controls } from "~/pages/video-player/controls";

// NOTE: Regular safe area view, but ignore the bottom bar on ios
// when in landscape
const SafeAreaView_ = withUnistyles(
	SafeAreaView,
	Platform.OS === "ios"
		? (_, rt) => ({
				edges: rt.isLandscape
					? (["top", "left", "right"] as const)
					: undefined,
			})
		: undefined,
);

export default function FullscreenVideoPlayer() {
	const isMobile = Device.deviceType !== Device.DeviceType.TABLET;
	const router = useRouter();
	const [fitIsCover, setFitIsCover] = useState(false);
	const [currentTrack] = useAtom(currentTrackAtom);
	const player = useAtomValue(videoPlayerAtom);
	const ref = useRef<VideoViewRef>(null as any);
	const closePlayer = useCallback(() => {
		router.back();
	}, [isMobile]);

	usePlayerPip(ref, player);
	useEffect(() => {
		if (currentTrack?.track.type !== "Video") closePlayer();
	}, [currentTrack, closePlayer]);
	useEffect(() => {
		if (isMobile) {
			// Allowing mobiles to use landscape mode
			ScreenOrientation.unlockAsync();
		}
		if (Platform.OS !== "ios") {
			setStatusBarHidden(true);
		}
		return () => {
			if (isMobile) {
				ScreenOrientation.lockAsync(
					ScreenOrientation.OrientationLock.PORTRAIT_UP,
				);
			}
		};
	}, []);
	const insets = useSafeAreaInsets();
	return (
		<>
			<Stack.Screen
				options={{
					headerShown: false,
					// NOTE: Bugged on iOS, and actually not needed anyway
					// presentation: "fullScreenModal",
					statusBarHidden: true,
					navigationBarHidden: true,
					animation: "slide_from_right",
				}}
			/>
			<SafeAreaView_ style={styles.root}>
				<Controls
					style={[
						styles.controls,
						{ top: insets.top, bottom: insets.bottom },
					]}
					fitIsCover={fitIsCover}
					toggleFit={() => setFitIsCover((b) => !b)}
					close={closePlayer}
				/>
				{player && (
					<VideoView
						resizeMode={fitIsCover ? "cover" : "contain"}
						ref={ref}
						player={player}
						keepScreenAwake
						autoEnterPictureInPicture
						pictureInPicture
						style={{ height: "100%", width: "100%" }}
					/>
				)}
			</SafeAreaView_>
		</>
	);
}

const styles = StyleSheet.create(() => ({
	root: { flex: 1, backgroundColor: "#000000" },
	controls: {
		alignSelf: "center",
		position: "absolute",
		zIndex: 1,
	},
}));
