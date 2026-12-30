import { BottomSheetDraggableView } from "@gorhom/bottom-sheet";
import { useAtomValue, useSetAtom } from "jotai";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import DraggableFlatList, {
	ScaleDecorator,
} from "react-native-draggable-flatlist";
import { StyleSheet } from "react-native-unistyles";
import {
	cursorAtom,
	playlistAtom,
	removeTrackAtom,
	reorderAtom,
	skipTrackAtom,
	type TrackState,
} from "@/state/player";
import { DeleteIcon, DownloadIcon, PlaylistIcon } from "@/ui/icons";
import formatArtists from "@/utils/format-artists";
import { useQueryClient } from "~/api";
import { ListItem } from "~/components/item/list-item";
import { useIsDownloaded } from "~/downloads";
import * as Haptics from "~/haptics";
import { Divider } from "~/primitives/divider";
import { Icon } from "~/primitives/icon";
import { Pressable } from "~/primitives/pressable";
import { Text } from "~/primitives/text";
import { breakpoints } from "~/theme";

export const Queue = () => {
	"use no memo";
	const queryClient = useQueryClient();
	const playlist = useAtomValue(playlistAtom);
	const reorderTracks = useSetAtom(reorderAtom);
	const { t } = useTranslation();
	const removeTrack = useSetAtom(removeTrackAtom);
	const cursor = useAtomValue(cursorAtom);
	const skipTrack = useSetAtom(skipTrackAtom);
	const onItemPress = useCallback(
		(trackOffset: number) => {
			for (let i = 0; i < trackOffset + 1; i++) skipTrack(queryClient);
		},
		[skipTrack, queryClient],
	);
	const onItemDelete = useCallback(
		(trackOffset: number) => {
			removeTrack(cursor + 1 + trackOffset);
		},
		[playlist, cursor, removeTrack],
	);
	const onDragEnd = useCallback(
		(fromOffset: number, toOffset: number) => {
			reorderTracks({
				from: fromOffset + 1 + cursor,
				to: toOffset + 1 + cursor,
			});
		},
		[cursor, reorderTracks],
	);
	return (
		<View style={styles.root}>
			<Divider h />
			{playlist.length === 0 || cursor >= playlist.length - 1 ? (
				<View style={styles.emptyState}>
					<Icon
						icon={PlaylistIcon}
						variant="Broken"
						style={styles.emptyStateIcon}
					/>
					<Text
						content={t("emptyState.queue")}
						variant="thirdTitle"
						color="secondary"
					/>
				</View>
			) : (
				<BottomSheetDraggableView>
					<DraggableFlatList
						data={playlist.slice(cursor + 1)}
						onDragEnd={({ from, to }) => onDragEnd(from, to)}
						keyExtractor={(t, idx) => `${t.track.id}-${idx}`}
						renderItem={({ item: t, drag }) => {
							const idx = playlist.indexOf(t) - cursor - 1;
							return (
								<ScaleDecorator>
									<QueueItem
										onDrag={() => {
											drag();
											Haptics.onDragStart();
										}}
										track={t}
										onPress={() => onItemPress(idx)}
										onDelete={() => onItemDelete(idx)}
									/>
									<Divider h />
								</ScaleDecorator>
							);
						}}
					/>
				</BottomSheetDraggableView>
			)}
		</View>
	);
};

const QueueItem = ({
	track: { track, artist, featuring },
	onPress,
	onDelete,
	onDrag,
}: {
	track: TrackState;
	onPress: () => void;
	onDrag: () => void;
	onDelete: () => void;
}) => {
	const isDownloaded = useIsDownloaded(track.sourceFileId);
	return (
		<ListItem
			title={track.name}
			subtitle={formatArtists(artist, featuring)}
			onLongPress={onDrag}
			illustration={track.illustration}
			illustrationProps={{
				variant: "center",
				normalizedThumbnail: track.type === "Video",
			}}
			onPress={onPress}
			trailing={
				<View style={styles.trailingRow}>
					{isDownloaded && (
						<Icon
							icon={DownloadIcon}
							variant="Bold"
							style={styles.downloadedIcon}
						/>
					)}
					<Pressable onPress={onDelete}>
						<Icon icon={DeleteIcon} style={styles.deleteIcon} />
					</Pressable>
				</View>
			}
		/>
	);
};

const styles = StyleSheet.create((theme) => ({
	root: { width: "100%", flex: 1, maxWidth: breakpoints.md },
	trailingRow: { flexDirection: "row", gap: theme.gap(1) },
	deleteIcon: { color: theme.colors.error },
	downloadedIcon: { color: theme.colors.divider },
	emptyState: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		gap: theme.gap(2),
	},

	emptyStateIcon: {
		color: theme.colors.text.secondary,
	},
}));
