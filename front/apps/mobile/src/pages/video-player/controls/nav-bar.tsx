import { LinearGradient } from "expo-linear-gradient";
import type { ViewStyle } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { BackIcon, FitCoverIcon } from "@/ui/icons";
import { Icon } from "~/primitives/icon";
import { Pressable } from "~/primitives/pressable";

type Props = {
	style: ViewStyle;
	close: () => void;
	fitIsCover: boolean;
	toggleFit: () => void;
};

export const NavigationBar = ({
	style,
	close,
	fitIsCover,
	toggleFit,
}: Props) => {
	return (
		<LinearGradient
			style={[styles.root, style]}
			colors={["black", "transparent"]}
		>
			<Pressable onPress={close} disableRequestAnimationFrame>
				<Icon icon={BackIcon} style={{ color: "white" }} />
			</Pressable>

			<Pressable onPress={toggleFit} disableRequestAnimationFrame>
				<Icon
					icon={FitCoverIcon}
					variant={fitIsCover ? "Bold" : "Outline"}
					style={{ color: "white" }}
				/>
			</Pressable>
		</LinearGradient>
	);
};

const styles = StyleSheet.create((theme) => ({
	root: {
		width: "100%",
		padding: theme.gap(2),
		flexDirection: "row",
		justifyContent: "space-between",
	},
}));
