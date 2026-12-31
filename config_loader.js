"use strict";
let { nip19 } = require("nostr-tools");
const { version } = require("./package.json");
let config = require(process.env.BOSTR_CONFIG_PATH || "./config");

// The following warning will be removed in the next 2 stable release
if (config.approved_publishers?.length) {
    config.allowed_publishers = config.approved_publishers;
    console.warn(process.pid, "[config]");
    console.warn(process.pid, "[config]", "!!! Attention !!!");
    console.warn(process.pid, "[config]", "approved_publishers is deprecated. rename as allowed_publishers");
    console.warn(process.pid, "[config]");
}

config.authorized_keys = config.authorized_keys?.map(i => i.startsWith("npub") ? nip19.decode(i).data : i);
config.allowed_publishers = config.allowed_publishers?.map(i => i.startsWith("npub") ? nip19.decode(i).data : i);
config.blocked_publishers = config.blocked_publishers?.map(i => i.startsWith("npub") ? nip19.decode(i).data : i);

for (const key in config.private_keys) {
    if (!key.startsWith("npub")) continue;
    config.private_keys[nip19.decode(key).data] = config.private_keys[key];

    delete config.private_keys[key];
}

config.log_about_relays = process.env.LOG_ABOUT_RELAYS || config.log_about_relays;

config.loadbalancer = config.loadbalancer || [];
if (config.relays.length) config.loadbalancer.unshift(undefined);

// CL MaxEoseScore: Set <max_eose_score> as 0 if configured relays is under of the expected number from <max_eose_score>
if (config.relays.length < config.max_eose_score) config.max_eose_score = 0;

config.max_client_subs = (config.max_client_subs != null && 0 < config.max_client_subs ? config.max_client_subs : null);

config.idle_sessions = (config.idle_sessions != null && 0 < config.idle_sessions ? config.idle_sessions : 0);

config.server_meta.version = version;
config.server_meta.limitation = {
    auth_required: (config.server_meta.loadbalancer?.length || config.authorized_keys?.length) ? true : false,
    max_subscriptions: (config.max_client_subs != null && 0 < config.max_client_subs ? config.max_client_subs : undefined),
};

module.exports = {
    ...config,

    isPubkeyInConfig(pubkey) {
        return (this.authorized_keys?.includes(pubkey) || pubkey in this.private_keys);
    }
}