/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Modified 2026-12-28 as a separate user plugin with optional DM handling.
 * Upstream: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/autoJumpToMessage
 */

import { definePluginSettings } from "@api/Settings";
import { EquicordDevs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelRouter, ChannelStore, UserGuildSettingsStore } from "@webpack/common";

const settings = definePluginSettings({
    onlyWhenUnfocused: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Only automatically jump to messages when Discord's window is unfocused.",
    },
    includeDirectMessages: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Automatically jump to one-on-one and group DMs when you receive a notification.",
    },
});

export default definePlugin({
    name: "AutoJumpToMessage DMs",
    description: "Jump to channels on notifications, with an option to skip one-on-one and group DMs.",
    searchTerms: ["AutoJumpToMessage DMs", "AutoJumpToMessageDMs"],
    tags: ["Chat", "Utility"],
    authors: [EquicordDevs.k304],
    settings,
    flux: {
        RPC_NOTIFICATION_CREATE({ channelId }) {
            if (!channelId || (settings.store.onlyWhenUnfocused && document.hasFocus())) return;

            const channel = ChannelStore.getChannel(channelId);
            if (!settings.store.includeDirectMessages && (!channel || channel.isPrivate())) return;
            if (UserGuildSettingsStore.isGuildOrCategoryOrChannelMuted(channel?.guild_id, channelId)) return;

            ChannelRouter.transitionToChannel(channelId);
        }
    },
});
