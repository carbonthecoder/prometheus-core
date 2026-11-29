export interface CommandEntry {
  name: string;
  module: string;
  syntax: string;
  description: string;
  permission: string;
  responsePreview: string;
}

export const COMMANDS: CommandEntry[] = [
  {
    "name": "/birthday set",
    "module": "AUTOMATION",
    "syntax": "/birthday set <month> <day>",
    "description": "Set your birthday",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/birthday info",
    "module": "AUTOMATION",
    "syntax": "/birthday info [user]",
    "description": "View birthday information",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/birthday list",
    "module": "AUTOMATION",
    "syntax": "/birthday list",
    "description": "List all birthdays in the server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/birthday remove",
    "module": "AUTOMATION",
    "syntax": "/birthday remove",
    "description": "Remove your birthday",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/birthday next",
    "module": "AUTOMATION",
    "syntax": "/birthday next",
    "description": "Show upcoming birthdays",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/birthday setchannel",
    "module": "AUTOMATION",
    "syntax": "/birthday setchannel [channel]",
    "description": "Set or disable the channel for birthday announcements. (Manage Server required)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/app-admin setup",
    "module": "AUTOMATION",
    "syntax": "/app-admin setup",
    "description": "Set up a new application",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/app-admin review",
    "module": "AUTOMATION",
    "syntax": "/app-admin review <id>",
    "description": "Approve or deny an application",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/app-admin list",
    "module": "AUTOMATION",
    "syntax": "/app-admin list [status] [role] [user] [limit]",
    "description": "List all applications",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/app-admin dashboard",
    "module": "AUTOMATION",
    "syntax": "/app-admin dashboard [application]",
    "description": "Open the applications configuration dashboard",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/apply submit",
    "module": "AUTOMATION",
    "syntax": "/apply submit <application>",
    "description": "Submit an application for a role",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/apply status",
    "module": "AUTOMATION",
    "syntax": "/apply status [id]",
    "description": "Check the status of your application",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/apply list",
    "module": "AUTOMATION",
    "syntax": "/apply list",
    "description": "List available applications to apply for",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate afk",
    "module": "AUTOMATION",
    "syntax": "/automate afk [reason]",
    "description": "Set your AFK status",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate remind",
    "module": "AUTOMATION",
    "syntax": "/automate remind <minutes> <message>",
    "description": "Set a quick reminder in minutes",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate tag",
    "module": "AUTOMATION",
    "syntax": "/automate tag <action> [name] [content]",
    "description": "Create, get, or delete a custom server tag",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate sticky",
    "module": "AUTOMATION",
    "syntax": "/automate sticky [text]",
    "description": "Pin or remove a sticky message at the bottom of this channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate autoreact",
    "module": "AUTOMATION",
    "syntax": "/automate autoreact [emoji]",
    "description": "Auto-react to every message in this channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate autoresponder",
    "module": "AUTOMATION",
    "syntax": "/automate autoresponder <trigger> [reply]",
    "description": "Add or remove an auto-reply keyword",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate highlight",
    "module": "AUTOMATION",
    "syntax": "/automate highlight <word>",
    "description": "Get a DM when a keyword is mentioned in chat",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate prefix",
    "module": "AUTOMATION",
    "syntax": "/automate prefix <symbol>",
    "description": "Change the server prefix (default: !)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate starboard",
    "module": "AUTOMATION",
    "syntax": "/automate starboard <channel> [stars]",
    "description": "Configure Starboard channel & star threshold",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate confess",
    "module": "AUTOMATION",
    "syntax": "/automate confess [message] [channel]",
    "description": "Send an anonymous confession or set the confession channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate event",
    "module": "AUTOMATION",
    "syntax": "/automate event <title> <when>",
    "description": "Create an interactive Event RSVP card",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate schedule",
    "module": "AUTOMATION",
    "syntax": "/automate schedule <minutes> <message>",
    "description": "Schedule a delayed announcement in this channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate bumpreminder",
    "module": "AUTOMATION",
    "syntax": "/automate bumpreminder <enabled>",
    "description": "Enable/disable 2-hour Disboard bump reminder in this channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate autoslowmode",
    "module": "AUTOMATION",
    "syntax": "/automate autoslowmode <enabled>",
    "description": "Toggle adaptive channel slowmode during chat spikes",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate alerts",
    "module": "AUTOMATION",
    "syntax": "/automate alerts <channel> <source> <handle>",
    "description": "Set channel for GitHub / YouTube / Twitch alerts",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate afklist",
    "module": "AUTOMATION",
    "syntax": "/automate afklist",
    "description": "View currently AFK members in this server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate tagclear",
    "module": "AUTOMATION",
    "syntax": "/automate tagclear",
    "description": "[Admin] Clear all server tags",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate autothread",
    "module": "AUTOMATION",
    "syntax": "/automate autothread <channel> <enabled>",
    "description": "Toggle auto-thread creation on every message in a channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automate autodelete",
    "module": "AUTOMATION",
    "syntax": "/automate autodelete <channel> <seconds>",
    "description": "Auto-delete messages in a channel after X seconds (0 to disable)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement setup",
    "module": "AUTOMATION",
    "syntax": "/engagement setup [channel] [messages]",
    "description": "Enable chat drops in a channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement drop",
    "module": "AUTOMATION",
    "syntax": "/engagement drop [type]",
    "description": "Trigger an engagement chat drop right now",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement status",
    "module": "AUTOMATION",
    "syntax": "/engagement status",
    "description": "View current chat engagement settings",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement disable",
    "module": "AUTOMATION",
    "syntax": "/engagement disable",
    "description": "Disable automatic chat drops",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement counting",
    "module": "AUTOMATION",
    "syntax": "/engagement counting <action> [channel]",
    "description": "Configure a server counting channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement story",
    "module": "AUTOMATION",
    "syntax": "/engagement story <action> [channel]",
    "description": "One-word collaborative server story",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement haiku",
    "module": "AUTOMATION",
    "syntax": "/engagement haiku <enabled>",
    "description": "Toggle 5-7-5 haiku detection in chat",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement pulse",
    "module": "AUTOMATION",
    "syntax": "/engagement pulse <channel>",
    "description": "Set weekly Sunday Server Pulse recap channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement meme",
    "module": "AUTOMATION",
    "syntax": "/engagement meme <action> [url]",
    "description": "Submit a meme or view weekly meme battle standings",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement focus",
    "module": "AUTOMATION",
    "syntax": "/engagement focus <action> [minutes] [channel]",
    "description": "Pomodoro VC focus session & study hall",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement studybuddy",
    "module": "AUTOMATION",
    "syntax": "/engagement studybuddy <action> [tags]",
    "description": "Match with members sharing study or hobby tags",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/engagement automessages",
    "module": "AUTOMATION",
    "syntax": "/engagement automessages <enabled>",
    "description": "Master toggle for unprompted bot embeds",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/feedback send",
    "module": "AUTOMATION",
    "syntax": "/feedback send <rating> <review> [attachment]",
    "description": "Submit a server review with a 1-5 star rating",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/feedback setup",
    "module": "AUTOMATION",
    "syntax": "/feedback setup <channel>",
    "description": "Configure the destination channel for reviews (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/qotd",
    "module": "AUTOMATION",
    "syntax": "/qotd",
    "description": "Post a Question of the Day or conversation starter to revive chat",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/suggest send",
    "module": "AUTOMATION",
    "syntax": "/suggest send <text>",
    "description": "Submit a suggestion to the server proposal feed",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/suggest setup",
    "module": "AUTOMATION",
    "syntax": "/suggest setup <channel>",
    "description": "Configure the destination channel for suggestions (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/suggest approve",
    "module": "AUTOMATION",
    "syntax": "/suggest approve <message_id> [note]",
    "description": "Approve a suggestion by message ID (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/suggest deny",
    "module": "AUTOMATION",
    "syntax": "/suggest deny <message_id> [note]",
    "description": "Deny a suggestion by message ID (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/suggest consider",
    "module": "AUTOMATION",
    "syntax": "/suggest consider <message_id> [note]",
    "description": "Mark a suggestion as under consideration (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activate",
    "module": "UTILITIES",
    "syntax": "/activate <key>",
    "description": "Activate Prometheus in this server with a license key",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/help",
    "module": "UTILITIES",
    "syntax": "/help [search]",
    "description": "Browse all commands, subcommands, and prefix shortcuts",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/license status",
    "module": "UTILITIES",
    "syntax": "/license status",
    "description": "Check the license status for this server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/license transfer",
    "module": "UTILITIES",
    "syntax": "/license transfer <key>",
    "description": "Transfer an existing license key to this server (30-day cooldown)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/license create",
    "module": "UTILITIES",
    "syntax": "/license create [buyer] [days]",
    "description": "[Dev Only] Generate a new license key",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/license revoke",
    "module": "UTILITIES",
    "syntax": "/license revoke <key>",
    "description": "[Dev Only] Revoke a license key",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ping",
    "module": "UTILITIES",
    "syntax": "/ping",
    "description": "Checks the bot's latency and API speed",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/stats",
    "module": "UTILITIES",
    "syntax": "/stats",
    "description": "View bot statistics",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/support",
    "module": "UTILITIES",
    "syntax": "/support",
    "description": "Get link to the support server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/trial start",
    "module": "UTILITIES",
    "syntax": "/trial start",
    "description": "Unlock all commands for 72 hours (1 trial per server)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/trial status",
    "module": "UTILITIES",
    "syntax": "/trial status",
    "description": "Check your trial or license expiry",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/auction create",
    "module": "ECONOMY",
    "syntax": "/auction create <item> <start_bid> <minutes>",
    "description": "Start a live auction with bidding buttons",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/auction list",
    "module": "ECONOMY",
    "syntax": "/auction list",
    "description": "List active auctions in this server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/balance",
    "module": "ECONOMY",
    "syntax": "/balance [user]",
    "description": "Check your or someone else's balance",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/beg",
    "module": "ECONOMY",
    "syntax": "/beg",
    "description": "Beg for a small amount of money",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/buy",
    "module": "ECONOMY",
    "syntax": "/buy <item_id> [quantity]",
    "description": "Buy an item from the shop",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/daily",
    "module": "ECONOMY",
    "syntax": "/daily",
    "description": "Claim your daily cash reward",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/deposit",
    "module": "ECONOMY",
    "syntax": "/deposit <amount>",
    "description": "Deposit money from your wallet into your bank",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind work",
    "module": "ECONOMY",
    "syntax": "/grind work",
    "description": "Work a shift for coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind crime",
    "module": "ECONOMY",
    "syntax": "/grind crime",
    "description": "Risk a heist for high reward or fine",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind rob",
    "module": "ECONOMY",
    "syntax": "/grind rob <user>",
    "description": "Attempt to rob a member’s wallet",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind weekly",
    "module": "ECONOMY",
    "syntax": "/grind weekly",
    "description": "Claim weekly coin reward",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind monthly",
    "module": "ECONOMY",
    "syntax": "/grind monthly",
    "description": "Claim monthly coin reward",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind fish",
    "module": "ECONOMY",
    "syntax": "/grind fish",
    "description": "Go fishing for coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind mine",
    "module": "ECONOMY",
    "syntax": "/grind mine",
    "description": "Mine ores for coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind dig",
    "module": "ECONOMY",
    "syntax": "/grind dig",
    "description": "Dig for buried coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind gift",
    "module": "ECONOMY",
    "syntax": "/grind gift <user> <amount>",
    "description": "Send a coin gift to another member",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind bio",
    "module": "ECONOMY",
    "syntax": "/grind bio <text>",
    "description": "Set your profile bio",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind rep",
    "module": "ECONOMY",
    "syntax": "/grind rep <user>",
    "description": "Give +1 reputation to a member (12h cooldown)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind marry",
    "module": "ECONOMY",
    "syntax": "/grind marry <user>",
    "description": "Marry another server member",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind divorce",
    "module": "ECONOMY",
    "syntax": "/grind divorce",
    "description": "End your current server marriage",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind clan",
    "module": "ECONOMY",
    "syntax": "/grind clan <action> [name]",
    "description": "Create, join, or inspect server clans",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind invest",
    "module": "ECONOMY",
    "syntax": "/grind invest <action> [ticker] [amount]",
    "description": "Buy/sell virtual server stocks",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind quests",
    "module": "ECONOMY",
    "syntax": "/grind quests",
    "description": "View and claim your 3 daily objectives",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind pet",
    "module": "ECONOMY",
    "syntax": "/grind pet <action> [name]",
    "description": "Adopt, feed, and check your economy pet",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind family",
    "module": "ECONOMY",
    "syntax": "/grind family <action> [user]",
    "description": "Manage your server family tree (adopt, friend, view)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind job",
    "module": "ECONOMY",
    "syntax": "/grind job <action> [name]",
    "description": "Browse and apply for higher-paying jobs",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/grind achievements",
    "module": "ECONOMY",
    "syntax": "/grind achievements [user]",
    "description": "View unlocked economy and activity badges",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/inventory",
    "module": "ECONOMY",
    "syntax": "/inventory",
    "description": "View your economy inventory",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/pay",
    "module": "ECONOMY",
    "syntax": "/pay <user> <amount>",
    "description": "Pay another user some of your cash",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/profile",
    "module": "ECONOMY",
    "syntax": "/profile [user]",
    "description": "Generate a minimalist member card showing balance, level, and XP",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/shop browse",
    "module": "ECONOMY",
    "syntax": "/shop browse",
    "description": "Browse the economy shop.",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/shop config setrole",
    "module": "ECONOMY",
    "syntax": "/shop config setrole <role>",
    "description": "Set the Discord role granted when the Premium Role shop item is purchased.",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vouch give",
    "module": "ECONOMY",
    "syntax": "/vouch give <user> <stars> <deal>",
    "description": "Leave a 1-5 star vouch for a member after a trade/deal",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vouch profile",
    "module": "ECONOMY",
    "syntax": "/vouch profile [user]",
    "description": "Check a member’s Trust Score and vouches",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vouch scammer",
    "module": "ECONOMY",
    "syntax": "/vouch scammer <user> <flagged> [reason]",
    "description": "[Staff] Flag or unflag a confirmed scammer",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/withdraw",
    "module": "ECONOMY",
    "syntax": "/withdraw <amount>",
    "description": "Withdraw money from your bank to your wallet",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games xo",
    "module": "ECONOMY",
    "syntax": "/games xo <opponent>",
    "description": "Play 3x3 Tic-Tac-Toe with buttons",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games blackjack",
    "module": "ECONOMY",
    "syntax": "/games blackjack [bet]",
    "description": "Play Blackjack against the dealer",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games slots",
    "module": "ECONOMY",
    "syntax": "/games slots [bet]",
    "description": "Spin the 3-reel slot machine",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games coinflip",
    "module": "ECONOMY",
    "syntax": "/games coinflip <side> [bet]",
    "description": "Flip a coin for virtual coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games dice",
    "module": "ECONOMY",
    "syntax": "/games dice [bet]",
    "description": "Roll dice vs the bot",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games 8ball",
    "module": "ECONOMY",
    "syntax": "/games 8ball <question>",
    "description": "Ask the magic 8-ball",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games truthordare",
    "module": "ECONOMY",
    "syntax": "/games truthordare",
    "description": "Get a Truth or Dare prompt",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games wouldyourather",
    "module": "ECONOMY",
    "syntax": "/games wouldyourather",
    "description": "Vote on a Would You Rather question",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games roulette",
    "module": "ECONOMY",
    "syntax": "/games roulette <bet> <pick>",
    "description": "Spin the roulette wheel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games crash",
    "module": "ECONOMY",
    "syntax": "/games crash <bet> <cashout>",
    "description": "Pick a cashout multiplier before it crashes",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games highlow",
    "module": "ECONOMY",
    "syntax": "/games highlow <bet> <guess>",
    "description": "Guess if the next card is higher or lower",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games scratch",
    "module": "ECONOMY",
    "syntax": "/games scratch",
    "description": "Buy a $500 scratch card for up to 20x payout",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games rps",
    "module": "ECONOMY",
    "syntax": "/games rps <move> [bet]",
    "description": "Play Rock Paper Scissors for coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games lottery",
    "module": "ECONOMY",
    "syntax": "/games lottery <tickets>",
    "description": "Buy lottery tickets ($100 each) for the server pot",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games race",
    "module": "ECONOMY",
    "syntax": "/games race <bet> <horse>",
    "description": "Bet on one of 5 emoji horses",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games heist",
    "module": "ECONOMY",
    "syntax": "/games heist <buyin>",
    "description": "Run a risky vault heist for big coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games trivia",
    "module": "ECONOMY",
    "syntax": "/games trivia [answer]",
    "description": "Answer a quick trivia question for coins",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/games elimination",
    "module": "ECONOMY",
    "syntax": "/games elimination",
    "description": "Run an instant server battle royale roll",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/owo hunt",
    "module": "ECONOMY",
    "syntax": "/owo hunt",
    "description": "Hunt for a random pixel creature",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/owo zoo",
    "module": "ECONOMY",
    "syntax": "/owo zoo",
    "description": "View your caught creature collection",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/owo battle",
    "module": "ECONOMY",
    "syntax": "/owo battle",
    "description": "Battle a wild glitch bot with your squad",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/owo crate",
    "module": "ECONOMY",
    "syntax": "/owo crate",
    "description": "Open your daily loot crate",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/giveaway create",
    "module": "AUTOMATION",
    "syntax": "/giveaway create <duration> <winners> <prize> [channel]",
    "description": "Start a new giveaway in a channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/giveaway end",
    "module": "AUTOMATION",
    "syntax": "/giveaway end <messageid>",
    "description": "End an active giveaway immediately and pick winners",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/giveaway reroll",
    "module": "AUTOMATION",
    "syntax": "/giveaway reroll <messageid>",
    "description": "Pick new winners for an ended giveaway",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/giveaway delete",
    "module": "AUTOMATION",
    "syntax": "/giveaway delete <messageid>",
    "description": "Delete a giveaway message and remove it from records",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/jointocreate setup",
    "module": "VOICE & MUSIC",
    "syntax": "/jointocreate setup [category] [channel_name] [user_limit] [bitrate]",
    "description": "Set up a new Join to Create voice channel.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/jointocreate dashboard",
    "module": "VOICE & MUSIC",
    "syntax": "/jointocreate dashboard <trigger_channel>",
    "description": "Configure an existing Join to Create system.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc lock",
    "module": "VOICE & MUSIC",
    "syntax": "/vc lock",
    "description": "Lock your voice channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc unlock",
    "module": "VOICE & MUSIC",
    "syntax": "/vc unlock",
    "description": "Unlock your voice channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc hide",
    "module": "VOICE & MUSIC",
    "syntax": "/vc hide",
    "description": "Hide your voice channel from @everyone",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc show",
    "module": "VOICE & MUSIC",
    "syntax": "/vc show",
    "description": "Make your voice channel visible",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc rename",
    "module": "VOICE & MUSIC",
    "syntax": "/vc rename <name>",
    "description": "Rename your voice channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc limit",
    "module": "VOICE & MUSIC",
    "syntax": "/vc limit <count>",
    "description": "Set user limit (0 = unlimited)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc permit",
    "module": "VOICE & MUSIC",
    "syntax": "/vc permit <user>",
    "description": "Allow a user to join your locked/hidden VC",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc reject",
    "module": "VOICE & MUSIC",
    "syntax": "/vc reject <user>",
    "description": "Block and disconnect a user from your VC",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc transfer",
    "module": "VOICE & MUSIC",
    "syntax": "/vc transfer <user>",
    "description": "Transfer VC ownership to someone in the room",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc claim",
    "module": "VOICE & MUSIC",
    "syntax": "/vc claim",
    "description": "Claim ownership if the VC owner left",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc bitrate",
    "module": "VOICE & MUSIC",
    "syntax": "/vc bitrate <kbps>",
    "description": "Set voice channel bitrate in kbps (8-384)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/vc knock",
    "module": "VOICE & MUSIC",
    "syntax": "/vc knock <channel>",
    "description": "Ask the owner of a locked VC for access",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/leaderboard",
    "module": "LEVELING",
    "syntax": "/leaderboard [type] [user]",
    "description": "View all server leaderboards, channel stats, and personal activity cards",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level setup",
    "module": "LEVELING",
    "syntax": "/level setup <channel> [xp_min] [xp_max] [message] [xp_cooldown]",
    "description": "Enable and configure server leveling",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level add",
    "module": "LEVELING",
    "syntax": "/level add <user> <levels>",
    "description": "Add levels to a member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level remove",
    "module": "LEVELING",
    "syntax": "/level remove <user> <levels>",
    "description": "Remove levels from a member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level set",
    "module": "LEVELING",
    "syntax": "/level set <user> <level>",
    "description": "Set a member exact level",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level reward",
    "module": "LEVELING",
    "syntax": "/level reward <level> [role]",
    "description": "Set or remove a role reward for reaching a level",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level voicexp",
    "module": "LEVELING",
    "syntax": "/level voicexp <enabled>",
    "description": "Toggle Voice XP for active voice channel members",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level rewards",
    "module": "LEVELING",
    "syntax": "/level rewards",
    "description": "List all configured level role rewards",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level multiplier",
    "module": "LEVELING",
    "syntax": "/level multiplier <rate>",
    "description": "Set server-wide XP multiplier (0.5x - 5x)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level ignorechannel",
    "module": "LEVELING",
    "syntax": "/level ignorechannel <channel>",
    "description": "Toggle XP gain in a channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level ignorerole",
    "module": "LEVELING",
    "syntax": "/level ignorerole <role>",
    "description": "Toggle XP gain for a role",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/level resetall",
    "module": "LEVELING",
    "syntax": "/level resetall <user>",
    "description": "Reset XP and levels for a specific user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/rank",
    "module": "LEVELING",
    "syntax": "/rank [user]",
    "description": "Check your or another user's rank and level",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/logging dashboard",
    "module": "SECURITY",
    "syntax": "/logging dashboard",
    "description": "Open the interactive logging dashboard — view status and toggle event categories.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/logging setchannel",
    "module": "SECURITY",
    "syntax": "/logging setchannel [channel] [disable]",
    "description": "Set the audit log channel for this server.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/logging filter add",
    "module": "SECURITY",
    "syntax": "/logging filter add <type> <id>",
    "description": "Add a user or channel to the log ignore list.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/logging filter remove",
    "module": "SECURITY",
    "syntax": "/logging filter remove <type> <id>",
    "description": "Remove a user or channel from the log ignore list.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/antinuke toggle",
    "module": "MODERATION",
    "syntax": "/antinuke toggle <enabled>",
    "description": "Toggle the antinuke active defense engine on or off",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/antinuke whitelist",
    "module": "MODERATION",
    "syntax": "/antinuke whitelist <user> <action>",
    "description": "Trust or untrust an administrator to bypass antinuke checks",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/antinuke status",
    "module": "MODERATION",
    "syntax": "/antinuke status",
    "description": "Inspect current antinuke status and trusted administrators",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/antinuke config",
    "module": "MODERATION",
    "syntax": "/antinuke config <burst_limit> <punishment>",
    "description": "Set burst threshold and punishment mode",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod toggle",
    "module": "MODERATION",
    "syntax": "/automod toggle <rule> <enabled>",
    "description": "Enable or disable an AutoMod filter",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod mediachannel",
    "module": "MODERATION",
    "syntax": "/automod mediachannel <channel> <mode>",
    "description": "Control media sharing in a specific channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod allowbadwords",
    "module": "MODERATION",
    "syntax": "/automod allowbadwords <action> [user] [role]",
    "description": "Allow or disallow a user or role to bypass the bad-word filter",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod altage",
    "module": "MODERATION",
    "syntax": "/automod altage <days>",
    "description": "Auto-kick accounts younger than X days on join (0 to disable)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod badword",
    "module": "MODERATION",
    "syntax": "/automod badword <action> <word>",
    "description": "Add or remove a custom blocked word",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/automod status",
    "module": "MODERATION",
    "syntax": "/automod status",
    "description": "View active AutoMod rules & exceptions",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ban",
    "module": "MODERATION",
    "syntax": "/ban <target> [reason]",
    "description": "Ban a user from the server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/cases",
    "module": "MODERATION",
    "syntax": "/cases [filter] [user] [limit]",
    "description": "View moderation cases and audit logs",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/dm",
    "module": "MODERATION",
    "syntax": "/dm <user> <message> [anonymous]",
    "description": "Send a direct message to a user (Staff only)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/kick",
    "module": "MODERATION",
    "syntax": "/kick <target> [reason]",
    "description": "Kick a user from the server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lock",
    "module": "MODERATION",
    "syntax": "/lock",
    "description": "Locks the current channel (prevents @everyone from sending messages).",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/massban",
    "module": "MODERATION",
    "syntax": "/massban <users> [reason] [delete_days]",
    "description": "Ban multiple users from the server at once",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/masskick",
    "module": "MODERATION",
    "syntax": "/masskick <users> [reason]",
    "description": "Kick multiple users from the server at once",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modmail setup",
    "module": "MODERATION",
    "syntax": "/modmail setup <channel>",
    "description": "Configure the staff channel where user DMs create support threads",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modmail close",
    "module": "MODERATION",
    "syntax": "/modmail close [reason]",
    "description": "Resolve and archive the active modmail support thread",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro quarantine",
    "module": "MODERATION",
    "syntax": "/modpro quarantine <user> [reason]",
    "description": "Strip all roles from a member and isolate them",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro unquarantine",
    "module": "MODERATION",
    "syntax": "/modpro unquarantine <user>",
    "description": "Restore saved roles to a quarantined member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro tempban",
    "module": "MODERATION",
    "syntax": "/modpro tempban <user> <minutes> [reason]",
    "description": "Temporarily ban a user for X minutes",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro nick",
    "module": "MODERATION",
    "syntax": "/modpro nick <user> [name]",
    "description": "Set or reset a member nickname",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro reason",
    "module": "MODERATION",
    "syntax": "/modpro reason <case_id> <reason>",
    "description": "Update the reason on a moderation case",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro modstats",
    "module": "MODERATION",
    "syntax": "/modpro modstats [staff]",
    "description": "View moderation action counts for staff",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro clearwarns",
    "module": "MODERATION",
    "syntax": "/modpro clearwarns <user>",
    "description": "Clear all warnings for a member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro permit",
    "module": "MODERATION",
    "syntax": "/modpro permit <user>",
    "description": "Permit a trusted user to bypass Anti-Nuke & AutoMod",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro unpermit",
    "module": "MODERATION",
    "syntax": "/modpro unpermit <user>",
    "description": "Remove a user from the trusted permit list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro permitlist",
    "module": "MODERATION",
    "syntax": "/modpro permitlist",
    "description": "List all permitted users",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro antiwebhook",
    "module": "MODERATION",
    "syntax": "/modpro antiwebhook <enabled>",
    "description": "Toggle anti-webhook creation guard",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro antichannel",
    "module": "MODERATION",
    "syntax": "/modpro antichannel <enabled>",
    "description": "Toggle anti-channel delete/create guard",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro antirole",
    "module": "MODERATION",
    "syntax": "/modpro antirole <enabled>",
    "description": "Toggle anti-role delete/create guard",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro slowmode",
    "module": "MODERATION",
    "syntax": "/modpro slowmode <seconds>",
    "description": "Set channel slowmode in seconds (0 to disable)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro nuke",
    "module": "MODERATION",
    "syntax": "/modpro nuke",
    "description": "Clone and delete the current channel to wipe history",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro lockdown",
    "module": "MODERATION",
    "syntax": "/modpro lockdown",
    "description": "Lock all text channels for @everyone",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro unlockdown",
    "module": "MODERATION",
    "syntax": "/modpro unlockdown",
    "description": "Unlock all text channels for @everyone",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro panic",
    "module": "MODERATION",
    "syntax": "/modpro panic",
    "description": "Emergency lockdown + slowmode 30s across text channels",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro softban",
    "module": "MODERATION",
    "syntax": "/modpro softban <user>",
    "description": "Ban and unban a user to purge their recent messages",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro audit",
    "module": "MODERATION",
    "syntax": "/modpro audit",
    "description": "Scan server roles for dangerous permissions",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro voicemute",
    "module": "MODERATION",
    "syntax": "/modpro voicemute <user> <muted>",
    "description": "Server-mute or unmute a member in voice",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro voicedeafen",
    "module": "MODERATION",
    "syntax": "/modpro voicedeafen <user> <deafened>",
    "description": "Server-deafen or undeafen a member in voice",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro voicemove",
    "module": "MODERATION",
    "syntax": "/modpro voicemove <user> <channel>",
    "description": "Move a member to another voice channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro voicedisconnect",
    "module": "MODERATION",
    "syntax": "/modpro voicedisconnect <user>",
    "description": "Disconnect a member from voice",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/modpro banlist",
    "module": "MODERATION",
    "syntax": "/modpro banlist",
    "description": "List active server bans",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge count",
    "module": "MODERATION",
    "syntax": "/purge count <amount>",
    "description": "Delete a number of recent messages",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge bots",
    "module": "MODERATION",
    "syntax": "/purge bots [amount]",
    "description": "Delete recent messages sent by bots",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge humans",
    "module": "MODERATION",
    "syntax": "/purge humans [amount]",
    "description": "Delete recent messages sent by humans",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge links",
    "module": "MODERATION",
    "syntax": "/purge links [amount]",
    "description": "Delete recent messages containing URLs",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge images",
    "module": "MODERATION",
    "syntax": "/purge images [amount]",
    "description": "Delete recent messages containing attachments or images",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge embeds",
    "module": "MODERATION",
    "syntax": "/purge embeds [amount]",
    "description": "Delete recent messages containing embeds",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge contains",
    "module": "MODERATION",
    "syntax": "/purge contains <text> [amount]",
    "description": "Delete recent messages containing a keyword",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/purge user",
    "module": "MODERATION",
    "syntax": "/purge user <target> [amount]",
    "description": "Delete recent messages from a specific user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role add",
    "module": "MODERATION",
    "syntax": "/role add <user> <role>",
    "description": "Add a role to a member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role remove",
    "module": "MODERATION",
    "syntax": "/role remove <user> <role>",
    "description": "Remove a role from a member",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role temp",
    "module": "MODERATION",
    "syntax": "/role temp <user> <role> <minutes>",
    "description": "Give a temporary role that auto-expires",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role all",
    "module": "MODERATION",
    "syntax": "/role all <role> <target>",
    "description": "Give a role to all humans, bots, or everyone",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role color",
    "module": "MODERATION",
    "syntax": "/role color <role> <hex>",
    "description": "Change a role’s hex color",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role customrole",
    "module": "MODERATION",
    "syntax": "/role customrole <name> [hex] [user]",
    "description": "Create a custom role for yourself or a booster",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role vanity",
    "module": "MODERATION",
    "syntax": "/role vanity <text> <role>",
    "description": "Configure Vanity Status Role (members with invite text in status get role)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role hoist",
    "module": "MODERATION",
    "syntax": "/role hoist <role>",
    "description": "Toggle whether a role displays separately",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role mentionable",
    "module": "MODERATION",
    "syntax": "/role mentionable <role>",
    "description": "Toggle whether anyone can mention a role",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role rename",
    "module": "MODERATION",
    "syntax": "/role rename <role> <name>",
    "description": "Rename a role",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role delete",
    "module": "MODERATION",
    "syntax": "/role delete <role>",
    "description": "Delete a role from the server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role info",
    "module": "MODERATION",
    "syntax": "/role info <role>",
    "description": "Inspect role details and member count",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role boosterrole",
    "module": "MODERATION",
    "syntax": "/role boosterrole <name> [color]",
    "description": "Create or customize your personal Server Booster role",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role sticky",
    "module": "MODERATION",
    "syntax": "/role sticky <role>",
    "description": "Toggle sticky-role (re-applied if member leaves and rejoins)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/role members",
    "module": "MODERATION",
    "syntax": "/role members <role>",
    "description": "List members who have a specific role",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/rollback snapshot",
    "module": "MODERATION",
    "syntax": "/rollback snapshot",
    "description": "Save a full structural snapshot of roles, categories, and channels",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/rollback restore",
    "module": "MODERATION",
    "syntax": "/rollback restore",
    "description": "Rebuild missing roles, categories, and channels from the latest snapshot",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/rollback status",
    "module": "MODERATION",
    "syntax": "/rollback status",
    "description": "View latest snapshot details",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/snipe deleted",
    "module": "MODERATION",
    "syntax": "/snipe deleted [index]",
    "description": "Show recently deleted message",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/snipe edited",
    "module": "MODERATION",
    "syntax": "/snipe edited [index]",
    "description": "Show recently edited message",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/snipe clear",
    "module": "MODERATION",
    "syntax": "/snipe clear",
    "description": "Clear snipe history in this channel (Manage Messages)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/timeout",
    "module": "MODERATION",
    "syntax": "/timeout <target> <duration> [reason]",
    "description": "Timeout a user for a specific duration.",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/trap setup",
    "module": "MODERATION",
    "syntax": "/trap setup [channel]",
    "description": "Set or create the honeypot trap channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/trap disable",
    "module": "MODERATION",
    "syntax": "/trap disable",
    "description": "Disable the honeypot trap",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/trap stats",
    "module": "MODERATION",
    "syntax": "/trap stats",
    "description": "View honeypot trap ban statistics",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/unban",
    "module": "MODERATION",
    "syntax": "/unban <target> [reason]",
    "description": "Unban a user from the server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/unlock",
    "module": "MODERATION",
    "syntax": "/unlock",
    "description": "Unlocks the current channel (allows @everyone to send messages again).",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/untimeout",
    "module": "MODERATION",
    "syntax": "/untimeout <target>",
    "description": "Remove timeout from a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/usernotes add",
    "module": "MODERATION",
    "syntax": "/usernotes add <target> <note> [type]",
    "description": "Add a note to a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/usernotes view",
    "module": "MODERATION",
    "syntax": "/usernotes view <target>",
    "description": "View notes for a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/usernotes remove",
    "module": "MODERATION",
    "syntax": "/usernotes remove <target> <index>",
    "description": "Remove a specific note from a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/usernotes clear",
    "module": "MODERATION",
    "syntax": "/usernotes clear <target>",
    "description": "Clear all notes for a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/warn",
    "module": "MODERATION",
    "syntax": "/warn <target> <reason>",
    "description": "Warn a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/warnings",
    "module": "MODERATION",
    "syntax": "/warnings <target>",
    "description": "View all warnings for a user",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/247",
    "module": "VOICE & MUSIC",
    "syntax": "/247 <action> [channel]",
    "description": "Keep Prometheus online 24/7 in a voice channel or leave it",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music pause",
    "module": "VOICE & MUSIC",
    "syntax": "/music pause",
    "description": "Pause the current track",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music resume",
    "module": "VOICE & MUSIC",
    "syntax": "/music resume",
    "description": "Resume paused audio playback",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music nowplaying",
    "module": "VOICE & MUSIC",
    "syntax": "/music nowplaying",
    "description": "Show details for the currently playing track",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music loop",
    "module": "VOICE & MUSIC",
    "syntax": "/music loop <mode>",
    "description": "Set loop mode",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music shuffle",
    "module": "VOICE & MUSIC",
    "syntax": "/music shuffle",
    "description": "Shuffle upcoming tracks in the queue",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music volume",
    "module": "VOICE & MUSIC",
    "syntax": "/music volume <percent>",
    "description": "Adjust playback volume (0-150%)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music clear",
    "module": "VOICE & MUSIC",
    "syntax": "/music clear",
    "description": "Clear all upcoming tracks from the queue",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/music 247",
    "module": "VOICE & MUSIC",
    "syntax": "/music 247 <enabled>",
    "description": "Toggle 24/7 mode (prevent auto-disconnect on idle)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro replay",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro replay",
    "description": "Replay the current track from the beginning",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro lyrics",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro lyrics [query]",
    "description": "Search lyrics for the current track or a query",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro filter",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro filter <preset>",
    "description": "Apply an FFmpeg audio filter",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro remove",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro remove <position>",
    "description": "Remove a track from the queue by position",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro skipto",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro skipto <position>",
    "description": "Jump directly to a track in the queue",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro move",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro move <from> <to>",
    "description": "Move a track to a different queue position",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro search",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro search <query>",
    "description": "Search and queue a track",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro clearfilters",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro clearfilters",
    "description": "Reset all audio filters",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro status",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro status",
    "description": "Show active filter, loop, and volume",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro playlist",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro playlist <action> [name]",
    "description": "Manage and play your saved playlists",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro autoplay",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro autoplay",
    "description": "Toggle autoplay when the queue finishes",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro 247",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro 247",
    "description": "Toggle 24/7 stay-in-voice mode",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro clearqueue",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro clearqueue",
    "description": "Clear all upcoming tracks without stopping the current song",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro swap",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro swap <first> <second>",
    "description": "Swap two tracks in the queue",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/musicpro lastfm",
    "module": "VOICE & MUSIC",
    "syntax": "/musicpro lastfm <action> [username]",
    "description": "Link Last.fm username or check profile/recent tracks",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/play",
    "module": "VOICE & MUSIC",
    "syntax": "/play <query>",
    "description": "Play a song by name, YouTube link, or direct audio stream in your voice channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/queue",
    "module": "VOICE & MUSIC",
    "syntax": "/queue",
    "description": "Display current audio queue and upcoming tracks",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/skip",
    "module": "VOICE & MUSIC",
    "syntax": "/skip [force]",
    "description": "Vote to skip the current track (or force-skip for mods)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/stop",
    "module": "VOICE & MUSIC",
    "syntax": "/stop",
    "description": "Stop audio playback, clear the queue, and disconnect from voice",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/reactroles setup",
    "module": "AUTOMATION",
    "syntax": "/reactroles setup <channel> <title> <description> <role1> [role2] [role3] [role4] [role5]",
    "description": "Set up a new reaction role panel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/reactroles dashboard",
    "module": "AUTOMATION",
    "syntax": "/reactroles dashboard [panel]",
    "description": "Manage and configure your reaction role panels",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/define",
    "module": "UTILITIES",
    "syntax": "/define <word>",
    "description": "Look up a word definition",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/google",
    "module": "UTILITIES",
    "syntax": "/google <query>",
    "description": "Search the web with instant summary and direct link",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/movie",
    "module": "UTILITIES",
    "syntax": "/movie <title> [type]",
    "description": "Search for a movie or TV show",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/urban",
    "module": "UTILITIES",
    "syntax": "/urban <term>",
    "description": "Search Urban Dictionary for definitions",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/analytics",
    "module": "LEVELING",
    "syntax": "/analytics",
    "description": "View 7-day server activity analytics & PNG chart",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/serverstats create",
    "module": "LEVELING",
    "syntax": "/serverstats create <type> <channel_type> <category>",
    "description": "Create a new statistics tracker channel in a category",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/serverstats list",
    "module": "LEVELING",
    "syntax": "/serverstats list",
    "description": "List all statistics trackers for this server",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/serverstats update",
    "module": "LEVELING",
    "syntax": "/serverstats update <counter-id> [type]",
    "description": "Update an existing statistics tracker",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/serverstats delete",
    "module": "LEVELING",
    "syntax": "/serverstats delete <counter-id>",
    "description": "Delete an existing statistics tracker",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket setup",
    "module": "TICKETS",
    "syntax": "/ticket setup <panel_channel> <panel_message> [button_label] [category] [closed_category] [staff_role] [max_tickets_per_user] [dm_on_close]",
    "description": "Send a support ticket creation panel into a channel (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket claim",
    "module": "TICKETS",
    "syntax": "/ticket claim",
    "description": "Claim the active support ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket close",
    "module": "TICKETS",
    "syntax": "/ticket close [reason]",
    "description": "Close the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket priority",
    "module": "TICKETS",
    "syntax": "/ticket priority <level>",
    "description": "Set priority level on the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket add",
    "module": "TICKETS",
    "syntax": "/ticket add <user>",
    "description": "Add a user to the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket remove",
    "module": "TICKETS",
    "syntax": "/ticket remove <user>",
    "description": "Remove a user from the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket rename",
    "module": "TICKETS",
    "syntax": "/ticket rename <name>",
    "description": "Rename the current ticket channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket transcript",
    "module": "TICKETS",
    "syntax": "/ticket transcript",
    "description": "Export an HTML transcript of the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket blacklist",
    "module": "TICKETS",
    "syntax": "/ticket blacklist <user> <blocked>",
    "description": "Blacklist or unblacklist a user from opening tickets",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket topic",
    "module": "TICKETS",
    "syntax": "/ticket topic <text>",
    "description": "Update the current ticket channel topic",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket pin",
    "module": "TICKETS",
    "syntax": "/ticket pin <note>",
    "description": "Pin a staff notice in the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket unclaim",
    "module": "TICKETS",
    "syntax": "/ticket unclaim",
    "description": "Release your claim on the current ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ticket alert",
    "module": "TICKETS",
    "syntax": "/ticket alert <user>",
    "description": "Send a reminder ping to a user in the ticket",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai ask",
    "module": "UTILITIES",
    "syntax": "/ai ask <prompt>",
    "description": "Ask Prometheus AI anything",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai tldr",
    "module": "UTILITIES",
    "syntax": "/ai tldr",
    "description": "Summarize recent messages in this channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai imagine",
    "module": "UTILITIES",
    "syntax": "/ai imagine <prompt>",
    "description": "Generate an AI image",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai code",
    "module": "UTILITIES",
    "syntax": "/ai code <snippet>",
    "description": "Review or fix a code snippet",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai explain",
    "module": "UTILITIES",
    "syntax": "/ai explain <topic>",
    "description": "Explain any topic simply",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai translate",
    "module": "UTILITIES",
    "syntax": "/ai translate <language> <text>",
    "description": "Translate text to another language",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai rewrite",
    "module": "UTILITIES",
    "syntax": "/ai rewrite <text>",
    "description": "Polish or rewrite text cleanly",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai roast",
    "module": "UTILITIES",
    "syntax": "/ai roast <user>",
    "description": "Playful roast of a user",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/ai story",
    "module": "UTILITIES",
    "syntax": "/ai story <prompt>",
    "description": "Write a short story from a prompt",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/backup",
    "module": "UTILITIES",
    "syntax": "/backup",
    "description": "Creates a full JSON backup of the server layout (Channels, Roles, Categories).",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/calculate",
    "module": "UTILITIES",
    "syntax": "/calculate <expression>",
    "description": "Evaluate a mathematical expression",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/countdown",
    "module": "UTILITIES",
    "syntax": "/countdown [minutes] [seconds] [title]",
    "description": "Start a countdown timer",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/embedbuilder",
    "module": "UTILITIES",
    "syntax": "/embedbuilder",
    "description": "Build and post a fully custom embed with live preview",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/feed",
    "module": "UTILITIES",
    "syntax": "/feed <subreddit>",
    "description": "Fetch the top trending post from a Subreddit",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/poll",
    "module": "UTILITIES",
    "syntax": "/poll <question> <option1> <option2> [option3] [option4] [option5] [option6] [option7] [option8] [option9] [option10] [anonymous]",
    "description": "Create an instant poll with up to 10 choices",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/shorten",
    "module": "UTILITIES",
    "syntax": "/shorten <url> [custom]",
    "description": "Shorten any URL cleanly",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/time world",
    "module": "UTILITIES",
    "syntax": "/time world [timezone]",
    "description": "Check current date & time in a specific timezone",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/time unix",
    "module": "UTILITIES",
    "syntax": "/time unix",
    "description": "Get current Unix epoch seconds, milliseconds, and Discord tags",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/wormhole connect",
    "module": "UTILITIES",
    "syntax": "/wormhole connect",
    "description": "Link this channel to the Wormhole network.",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/wormhole disconnect",
    "module": "UTILITIES",
    "syntax": "/wormhole disconnect",
    "description": "Sever the Wormhole connection.",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/avatar",
    "module": "UTILITIES",
    "syntax": "/avatar [target]",
    "description": "Display a user's avatar image",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/firstmsg",
    "module": "UTILITIES",
    "syntax": "/firstmsg",
    "description": "Get a link to the first message in this channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/invites",
    "module": "UTILITIES",
    "syntax": "/invites [user]",
    "description": "Check invite statistics for yourself or another server member",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup banner",
    "module": "UTILITIES",
    "syntax": "/lookup banner [user]",
    "description": "Get a user’s banner",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup servericon",
    "module": "UTILITIES",
    "syntax": "/lookup servericon",
    "description": "Get the server icon",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup serverbanner",
    "module": "UTILITIES",
    "syntax": "/lookup serverbanner",
    "description": "Get the server banner",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup roleinfo",
    "module": "UTILITIES",
    "syntax": "/lookup roleinfo <role>",
    "description": "Inspect a role",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup channelinfo",
    "module": "UTILITIES",
    "syntax": "/lookup channelinfo [channel]",
    "description": "Inspect a channel",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup emojiinfo",
    "module": "UTILITIES",
    "syntax": "/lookup emojiinfo <emoji>",
    "description": "Inspect a custom emoji",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup enlarge",
    "module": "UTILITIES",
    "syntax": "/lookup enlarge <emoji>",
    "description": "Enlarge a custom emoji to full PNG/GIF",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup stealemoji",
    "module": "UTILITIES",
    "syntax": "/lookup stealemoji <emoji> [name]",
    "description": "Clone a custom emoji into this server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup translate",
    "module": "UTILITIES",
    "syntax": "/lookup translate <to> <text>",
    "description": "Translate text to another language",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup wikipedia",
    "module": "UTILITIES",
    "syntax": "/lookup wikipedia <query>",
    "description": "Search Wikipedia summary",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup github",
    "module": "UTILITIES",
    "syntax": "/lookup github <repo>",
    "description": "Look up a GitHub repository (owner/repo)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup npm",
    "module": "UTILITIES",
    "syntax": "/lookup npm <package>",
    "description": "Look up an npm package",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup crypto",
    "module": "UTILITIES",
    "syntax": "/lookup crypto <coin>",
    "description": "Live crypto price (USD)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup currency",
    "module": "UTILITIES",
    "syntax": "/lookup currency <amount> <from> <to>",
    "description": "Convert currency (e.g. 100 USD to INR)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup anime",
    "module": "UTILITIES",
    "syntax": "/lookup anime <title>",
    "description": "Search anime info",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup mcserver",
    "module": "UTILITIES",
    "syntax": "/lookup mcserver <ip>",
    "description": "Check Minecraft server status",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup roblox",
    "module": "UTILITIES",
    "syntax": "/lookup roblox <username>",
    "description": "Look up a Roblox user profile",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup qr",
    "module": "UTILITIES",
    "syntax": "/lookup qr <text>",
    "description": "Generate QR code",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup password",
    "module": "UTILITIES",
    "syntax": "/lookup password [length]",
    "description": "Generate random password (ephemeral)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup hex",
    "module": "UTILITIES",
    "syntax": "/lookup hex <code>",
    "description": "Preview a hex color",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup timestamp",
    "module": "UTILITIES",
    "syntax": "/lookup timestamp [minutes_from_now]",
    "description": "Generate Discord timestamp formats",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup baseconvert",
    "module": "UTILITIES",
    "syntax": "/lookup baseconvert <value> <from_base>",
    "description": "Convert a number between binary, decimal, and hex",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup perms",
    "module": "UTILITIES",
    "syntax": "/lookup perms [user]",
    "description": "Inspect a member effective server permissions",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup bots",
    "module": "UTILITIES",
    "syntax": "/lookup bots",
    "description": "List all bot accounts in this server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/lookup admins",
    "module": "UTILITIES",
    "syntax": "/lookup admins",
    "description": "List all human members with Administrator permission",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/report file",
    "module": "UTILITIES",
    "syntax": "/report file <user> <reason>",
    "description": "Report a user to the server moderation team.",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/report setchannel",
    "module": "UTILITIES",
    "syntax": "/report setchannel <channel>",
    "description": "Set the channel where user reports are sent. (Manage Server required)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/serverinfo",
    "module": "UTILITIES",
    "syntax": "/serverinfo",
    "description": "Get detailed information about the server",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo add",
    "module": "UTILITIES",
    "syntax": "/todo add <task>",
    "description": "Add a task to your to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo list",
    "module": "UTILITIES",
    "syntax": "/todo list",
    "description": "View your to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo complete",
    "module": "UTILITIES",
    "syntax": "/todo complete <number>",
    "description": "Mark a task as complete",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo remove",
    "module": "UTILITIES",
    "syntax": "/todo remove <number>",
    "description": "Remove a task from your to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo share create",
    "module": "UTILITIES",
    "syntax": "/todo share create <name>",
    "description": "Create a new shared to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo share add",
    "module": "UTILITIES",
    "syntax": "/todo share add <list_id> <user>",
    "description": "Add a member to a shared list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo share view",
    "module": "UTILITIES",
    "syntax": "/todo share view <list_id>",
    "description": "View a shared to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo share addtask",
    "module": "UTILITIES",
    "syntax": "/todo share addtask <list_id> <task>",
    "description": "Add a task to a shared to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/todo share remove",
    "module": "UTILITIES",
    "syntax": "/todo share remove <list_id> <number>",
    "description": "Remove a task from a shared to-do list",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/userinfo",
    "module": "UTILITIES",
    "syntax": "/userinfo [target]",
    "description": "Inspect user profile and security details with cozy aesthetic UI",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/weather",
    "module": "UTILITIES",
    "syntax": "/weather <city>",
    "description": "Get live weather for any city",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/wipedata",
    "module": "UTILITIES",
    "syntax": "/wipedata",
    "description": "Delete all your personal data from the bot (irreversible)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/verify member",
    "module": "SECURITY",
    "syntax": "/verify member",
    "description": "Verify yourself to unlock server channels",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/verify setup",
    "module": "SECURITY",
    "syntax": "/verify setup <verification_channel> <verified_role> [message] [button_text]",
    "description": "Send a verification panel into a channel (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/verify autoverify",
    "module": "SECURITY",
    "syntax": "/verify autoverify <role> <criteria> [account_age_days]",
    "description": "Configure automatic verification rules on join (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/verify remove",
    "module": "SECURITY",
    "syntax": "/verify remove <user>",
    "description": "Remove verified status from a member (Staff)",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity youtube",
    "module": "VOICE & MUSIC",
    "syntax": "/activity youtube",
    "description": "Watch YouTube videos together in a voice channel",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity poker",
    "module": "VOICE & MUSIC",
    "syntax": "/activity poker",
    "description": "Play Poker Night with friends",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity chess",
    "module": "VOICE & MUSIC",
    "syntax": "/activity chess",
    "description": "Play Chess in the Park",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity checkers",
    "module": "VOICE & MUSIC",
    "syntax": "/activity checkers",
    "description": "Play Checkers in the Park",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity letter-league",
    "module": "VOICE & MUSIC",
    "syntax": "/activity letter-league",
    "description": "Play the word-based game Letter League",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity spellcast",
    "module": "VOICE & MUSIC",
    "syntax": "/activity spellcast",
    "description": "Play the magical word game SpellCast",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity sketch",
    "module": "VOICE & MUSIC",
    "syntax": "/activity sketch",
    "description": "Play Sketch Heads (Pictionary style)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity blazing8s",
    "module": "VOICE & MUSIC",
    "syntax": "/activity blazing8s",
    "description": "Play the card game Blazing 8s",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity puttparty",
    "module": "VOICE & MUSIC",
    "syntax": "/activity puttparty",
    "description": "Play Putt Party (Mini-golf)",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity landio",
    "module": "VOICE & MUSIC",
    "syntax": "/activity landio",
    "description": "Play the territory game Land-io",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity bobble",
    "module": "VOICE & MUSIC",
    "syntax": "/activity bobble",
    "description": "Play Bobble League",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/activity knowwhat",
    "module": "VOICE & MUSIC",
    "syntax": "/activity knowwhat",
    "description": "Play Know What I Mean",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/radio play",
    "module": "VOICE & MUSIC",
    "syntax": "/radio play [station] [volume]",
    "description": "Start playing a 24/7 crystal-clear HD radio station",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/radio stop",
    "module": "VOICE & MUSIC",
    "syntax": "/radio stop",
    "description": "Stop the radio and disconnect from voice",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/radio volume",
    "module": "VOICE & MUSIC",
    "syntax": "/radio volume <level>",
    "description": "Adjust playback volume",
    "permission": "EVERYONE",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/autorole add",
    "module": "AUTOMATION",
    "syntax": "/autorole add <role>",
    "description": "Add a role to be automatically assigned to new members",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/autorole remove",
    "module": "AUTOMATION",
    "syntax": "/autorole remove <role>",
    "description": "Remove a role from auto-assignment",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/autorole list",
    "module": "AUTOMATION",
    "syntax": "/autorole list",
    "description": "List all auto-assigned roles",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/welcome setup",
    "module": "AUTOMATION",
    "syntax": "/welcome setup <channel> <message> [image] [ping]",
    "description": "Configure welcome messages on member join",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/welcome goodbye",
    "module": "AUTOMATION",
    "syntax": "/welcome goodbye <channel> <message> [image]",
    "description": "Configure goodbye messages when a member leaves",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/welcome disable",
    "module": "AUTOMATION",
    "syntax": "/welcome disable <target>",
    "description": "Disable welcome and/or goodbye messages",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/welcome boost",
    "module": "AUTOMATION",
    "syntax": "/welcome boost <channel> <message>",
    "description": "Configure Server Boost thank-you announcements",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "/welcome joindm",
    "module": "AUTOMATION",
    "syntax": "/welcome joindm [message]",
    "description": "Set or clear an automatic welcome DM for new members",
    "permission": "STAFF / ADMIN",
    "responsePreview": "Sapphire dark-mode embed"
  },
  {
    "name": "!ping",
    "module": "PREFIX (!)",
    "syntax": "!ping",
    "description": "Fast prefix shortcut for ping",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!prefix",
    "module": "PREFIX (!)",
    "syntax": "!prefix",
    "description": "Fast prefix shortcut for prefix",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!help",
    "module": "PREFIX (!)",
    "syntax": "!help",
    "description": "Fast prefix shortcut for help",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!uptime",
    "module": "PREFIX (!)",
    "syntax": "!uptime",
    "description": "Fast prefix shortcut for uptime",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!stats",
    "module": "PREFIX (!)",
    "syntax": "!stats",
    "description": "Fast prefix shortcut for stats",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!play",
    "module": "PREFIX (!)",
    "syntax": "!play",
    "description": "Fast prefix shortcut for play",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!skip",
    "module": "PREFIX (!)",
    "syntax": "!skip",
    "description": "Fast prefix shortcut for skip",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!stop",
    "module": "PREFIX (!)",
    "syntax": "!stop",
    "description": "Fast prefix shortcut for stop",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!pause",
    "module": "PREFIX (!)",
    "syntax": "!pause",
    "description": "Fast prefix shortcut for pause",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!resume",
    "module": "PREFIX (!)",
    "syntax": "!resume",
    "description": "Fast prefix shortcut for resume",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!queue",
    "module": "PREFIX (!)",
    "syntax": "!queue",
    "description": "Fast prefix shortcut for queue",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!shuffle",
    "module": "PREFIX (!)",
    "syntax": "!shuffle",
    "description": "Fast prefix shortcut for shuffle",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!loop",
    "module": "PREFIX (!)",
    "syntax": "!loop",
    "description": "Fast prefix shortcut for loop",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vol",
    "module": "PREFIX (!)",
    "syntax": "!vol",
    "description": "Fast prefix shortcut for vol",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!replay",
    "module": "PREFIX (!)",
    "syntax": "!replay",
    "description": "Fast prefix shortcut for replay",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!lyrics",
    "module": "PREFIX (!)",
    "syntax": "!lyrics",
    "description": "Fast prefix shortcut for lyrics",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!autoplay",
    "module": "PREFIX (!)",
    "syntax": "!autoplay",
    "description": "Fast prefix shortcut for autoplay",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!247",
    "module": "PREFIX (!)",
    "syntax": "!247",
    "description": "Fast prefix shortcut for 247",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!clearqueue",
    "module": "PREFIX (!)",
    "syntax": "!clearqueue",
    "description": "Fast prefix shortcut for clearqueue",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!skipto",
    "module": "PREFIX (!)",
    "syntax": "!skipto",
    "description": "Fast prefix shortcut for skipto",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!remove",
    "module": "PREFIX (!)",
    "syntax": "!remove",
    "description": "Fast prefix shortcut for remove",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!snipe",
    "module": "PREFIX (!)",
    "syntax": "!snipe",
    "description": "Fast prefix shortcut for snipe",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!av",
    "module": "PREFIX (!)",
    "syntax": "!av",
    "description": "Fast prefix shortcut for av",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!banner",
    "module": "PREFIX (!)",
    "syntax": "!banner",
    "description": "Fast prefix shortcut for banner",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!servericon",
    "module": "PREFIX (!)",
    "syntax": "!servericon",
    "description": "Fast prefix shortcut for servericon",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!serverinfo",
    "module": "PREFIX (!)",
    "syntax": "!serverinfo",
    "description": "Fast prefix shortcut for serverinfo",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!userinfo",
    "module": "PREFIX (!)",
    "syntax": "!userinfo",
    "description": "Fast prefix shortcut for userinfo",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!roleinfo",
    "module": "PREFIX (!)",
    "syntax": "!roleinfo",
    "description": "Fast prefix shortcut for roleinfo",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!channelinfo",
    "module": "PREFIX (!)",
    "syntax": "!channelinfo",
    "description": "Fast prefix shortcut for channelinfo",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!enlarge",
    "module": "PREFIX (!)",
    "syntax": "!enlarge",
    "description": "Fast prefix shortcut for enlarge",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!steal",
    "module": "PREFIX (!)",
    "syntax": "!steal",
    "description": "Fast prefix shortcut for steal",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!translate",
    "module": "PREFIX (!)",
    "syntax": "!translate",
    "description": "Fast prefix shortcut for translate",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!crypto",
    "module": "PREFIX (!)",
    "syntax": "!crypto",
    "description": "Fast prefix shortcut for crypto",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!anime",
    "module": "PREFIX (!)",
    "syntax": "!anime",
    "description": "Fast prefix shortcut for anime",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!qr",
    "module": "PREFIX (!)",
    "syntax": "!qr",
    "description": "Fast prefix shortcut for qr",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!hex",
    "module": "PREFIX (!)",
    "syntax": "!hex",
    "description": "Fast prefix shortcut for hex",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!ts",
    "module": "PREFIX (!)",
    "syntax": "!ts",
    "description": "Fast prefix shortcut for ts",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!tag",
    "module": "PREFIX (!)",
    "syntax": "!tag",
    "description": "Fast prefix shortcut for tag",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!invites",
    "module": "PREFIX (!)",
    "syntax": "!invites",
    "description": "Fast prefix shortcut for invites",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!purge",
    "module": "PREFIX (!)",
    "syntax": "!purge",
    "description": "Fast prefix shortcut for purge",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!kick",
    "module": "PREFIX (!)",
    "syntax": "!kick",
    "description": "Fast prefix shortcut for kick",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!ban",
    "module": "PREFIX (!)",
    "syntax": "!ban",
    "description": "Fast prefix shortcut for ban",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!unban",
    "module": "PREFIX (!)",
    "syntax": "!unban",
    "description": "Fast prefix shortcut for unban",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!mute",
    "module": "PREFIX (!)",
    "syntax": "!mute",
    "description": "Fast prefix shortcut for mute",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!unmute",
    "module": "PREFIX (!)",
    "syntax": "!unmute",
    "description": "Fast prefix shortcut for unmute",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!role",
    "module": "PREFIX (!)",
    "syntax": "!role",
    "description": "Fast prefix shortcut for role",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!lock",
    "module": "PREFIX (!)",
    "syntax": "!lock",
    "description": "Fast prefix shortcut for lock",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!unlock",
    "module": "PREFIX (!)",
    "syntax": "!unlock",
    "description": "Fast prefix shortcut for unlock",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!slowmode",
    "module": "PREFIX (!)",
    "syntax": "!slowmode",
    "description": "Fast prefix shortcut for slowmode",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!nuke",
    "module": "PREFIX (!)",
    "syntax": "!nuke",
    "description": "Fast prefix shortcut for nuke",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!quarantine",
    "module": "PREFIX (!)",
    "syntax": "!quarantine",
    "description": "Fast prefix shortcut for quarantine",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!unquarantine",
    "module": "PREFIX (!)",
    "syntax": "!unquarantine",
    "description": "Fast prefix shortcut for unquarantine",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!warn",
    "module": "PREFIX (!)",
    "syntax": "!warn",
    "description": "Fast prefix shortcut for warn",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!clearwarns",
    "module": "PREFIX (!)",
    "syntax": "!clearwarns",
    "description": "Fast prefix shortcut for clearwarns",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!nick",
    "module": "PREFIX (!)",
    "syntax": "!nick",
    "description": "Fast prefix shortcut for nick",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vc lock",
    "module": "PREFIX (!)",
    "syntax": "!vc lock",
    "description": "Fast prefix shortcut for vc lock",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vc unlock",
    "module": "PREFIX (!)",
    "syntax": "!vc unlock",
    "description": "Fast prefix shortcut for vc unlock",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vc hide",
    "module": "PREFIX (!)",
    "syntax": "!vc hide",
    "description": "Fast prefix shortcut for vc hide",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vc show",
    "module": "PREFIX (!)",
    "syntax": "!vc show",
    "description": "Fast prefix shortcut for vc show",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!vc claim",
    "module": "PREFIX (!)",
    "syntax": "!vc claim",
    "description": "Fast prefix shortcut for vc claim",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!tclose",
    "module": "PREFIX (!)",
    "syntax": "!tclose",
    "description": "Fast prefix shortcut for tclose",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!tclaim",
    "module": "PREFIX (!)",
    "syntax": "!tclaim",
    "description": "Fast prefix shortcut for tclaim",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!trename",
    "module": "PREFIX (!)",
    "syntax": "!trename",
    "description": "Fast prefix shortcut for trename",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!bal",
    "module": "PREFIX (!)",
    "syntax": "!bal",
    "description": "Fast prefix shortcut for bal",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!work",
    "module": "PREFIX (!)",
    "syntax": "!work",
    "description": "Fast prefix shortcut for work",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!crime",
    "module": "PREFIX (!)",
    "syntax": "!crime",
    "description": "Fast prefix shortcut for crime",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!daily",
    "module": "PREFIX (!)",
    "syntax": "!daily",
    "description": "Fast prefix shortcut for daily",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!weekly",
    "module": "PREFIX (!)",
    "syntax": "!weekly",
    "description": "Fast prefix shortcut for weekly",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!monthly",
    "module": "PREFIX (!)",
    "syntax": "!monthly",
    "description": "Fast prefix shortcut for monthly",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!fish",
    "module": "PREFIX (!)",
    "syntax": "!fish",
    "description": "Fast prefix shortcut for fish",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!mine",
    "module": "PREFIX (!)",
    "syntax": "!mine",
    "description": "Fast prefix shortcut for mine",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!dig",
    "module": "PREFIX (!)",
    "syntax": "!dig",
    "description": "Fast prefix shortcut for dig",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!rep",
    "module": "PREFIX (!)",
    "syntax": "!rep",
    "description": "Fast prefix shortcut for rep",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!qotd",
    "module": "PREFIX (!)",
    "syntax": "!qotd",
    "description": "Fast prefix shortcut for qotd",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!afk",
    "module": "PREFIX (!)",
    "syntax": "!afk",
    "description": "Fast prefix shortcut for afk",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!level",
    "module": "PREFIX (!)",
    "syntax": "!level",
    "description": "Fast prefix shortcut for level",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!rewards",
    "module": "PREFIX (!)",
    "syntax": "!rewards",
    "description": "Fast prefix shortcut for rewards",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  },
  {
    "name": "!lb",
    "module": "PREFIX (!)",
    "syntax": "!lb",
    "description": "Fast prefix shortcut for lb",
    "permission": "PREFIX SHORTCUT",
    "responsePreview": "Instant Sapphire response"
  }
];
