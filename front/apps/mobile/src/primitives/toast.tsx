/*
 * Meelo is a music server and application to enjoy your personal music files anywhere, anytime you want.
 * Copyright (C) 2023
 *
 * Meelo is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Meelo is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

import { DeviceType, deviceType } from "expo-device";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast, { type ToastConfig } from "react-native-toast-message";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import type IllustrationModel from "@/models/illustration";
import { CheckIcon, ErrorIcon } from "@/ui/icons";
import { Illustration } from "~/components/illustration";
import { Text } from "~/primitives/text";

type ToastProps = { text: string; image?: IllustrationModel | null };

export const showSuccessToast = (t: ToastProps) => {
	Toast.hide();
	Toast.show({ type: "success", text1: t.text, props: { image: t.image } });
};
export const showErrorToast = (t: ToastProps) => {
	Toast.hide();
	Toast.show({ type: "error", text1: t.text, props: { image: t.image } });
};

type ToastComponentProps = {
	text: string;
	variant: "success" | "error";
	image: IllustrationModel | null;
};

export const ToastComponent = ({
	text,
	variant,
	image,
}: ToastComponentProps) => {
	const Icon = variant === "success" ? CheckIcon : ErrorIcon;
	const { theme } = useUnistyles();
	styles.useVariants({ variant, isTablet: deviceType === DeviceType.TABLET });
	return (
		<Pressable style={styles.root} onPress={() => Toast.hide()}>
			{variant === "error" || !image ? (
				<Icon variant="Bold" style={styles.icon} />
			) : (
				<View style={{ height: theme.fontSize.rem(3) }}>
					<Illustration illustration={image} quality="low" />
				</View>
			)}
			<Text variant="thirdTitle" style={styles.text}>
				{text}
			</Text>
		</Pressable>
	);
};

const toastConfig: ToastConfig = {
	success: ({ text1, props }) => (
		<ToastComponent
			text={text1 ?? ""}
			variant="success"
			image={props.image}
		/>
	),
	error: ({ text1, props }) => (
		<ToastComponent
			text={text1 ?? ""}
			variant="error"
			image={props.image}
		/>
	),
};

export const ToastManager = () => {
	const { top } = useSafeAreaInsets();
	return <Toast config={toastConfig} topOffset={top} />;
};

const styles = StyleSheet.create((theme, rt) => ({
	root: {
		variants: {
			isTablet: {
				true: {
					alignSelf: "flex-end",
					marginRight: theme.gap(2),
				},
				false: {},
			},
		},
		maxWidth: rt.screen.width * 0.9,
		backgroundColor: theme.colors.background,
		borderRadius: theme.borderRadius * 1.5,
		padding: theme.gap(2),
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: theme.gap(1.5),
		elevation: 10,
	},
	icon: {
		variants: {
			variant: {
				success: { color: theme.colors.success },
				error: { color: theme.colors.error },
			},
		},
	},
	text: {
		flex: deviceType === DeviceType.PHONE ? 1 : undefined,
	},
}));
