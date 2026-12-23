// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkGithubSourceLinks from './plugins/remark-github-source-links.mjs';
import rehypeGithubSourceTable from './plugins/rehype-github-source-table.mjs';
import rehypeCheckSourceLinks, { sourceLinksIntegration } from './plugins/rehype-check-source-links.mjs';

export default defineConfig({
	markdown: {
		remarkPlugins: [
			// Links backticked source paths to the agentmux commit src/agentmux is
			// pinned to. Aliases and path rules: plugins/source-links.mjs.
			remarkGithubSourceLinks,
		],
		rehypePlugins: [
			// Must run after remarkGithubSourceLinks so it can detect the <a> tags
			rehypeGithubSourceTable,
			// Last: pins and checks every source link, however it was written.
			rehypeCheckSourceLinks,
		],
	},
	redirects: {
		'/subagent-watcher/': '/fleet/',
		'/architecture-overview': '/internals/architecture',
		'/reducer-stack': '/internals/reducer-stack',
		'/wrr': '/internals/wrr',
		'/persistence': '/internals/persistence',
		'/platform-support': '/internals/platform-support',
		'/building': '/internals/building',
		'/debugging': '/internals/debugging',
		'/contributing': '/internals/contributing',
		'/agent-app-api': '/internals/muxapi',
		'/internals/agent-app-api': '/internals/muxapi',
		'/interpane-comms': '/internals/interagent-comms',
		'/internals/interpane-comms': '/internals/interagent-comms',
		'/the-forge': '/instruction-sets',
		'/knowledge': '/memory',
		'/trust-center': '/connectors',
		'/armory': '/connectors',
		'/warden': '/pane-types',
		'/internals/warden': '/pane-types',
		'/jobs': '/drone',
	},
	integrations: [
		// Fails the build on a link into the agentmux source that doesn't resolve.
		sourceLinksIntegration(),
		starlight({
			title: 'AgentMux Docs',
			logo: {
				src: './src/assets/logo.svg',
				alt: 'AgentMux',
			},
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
				Footer: './src/components/Footer.astro',
			},
			head: [
				{ tag: 'meta', attrs: { name: 'color-scheme', content: 'dark light' } },
				// The header wordmark's font (public/fonts), fetched with the page and not after the CSS names it.
				{ tag: 'link', attrs: { rel: 'preload', href: '/fonts/archivo-latin-wdth-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
				{ tag: 'style', content: ':root{background:#0a0a0f}@media(prefers-color-scheme:light){:root{background:#f1f5f9}}' },
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico?v=3', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.svg?v=3', type: 'image/svg+xml' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon-32.png?v=3', type: 'image/png', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=3' } },
				// Don't paint a page until its content has been parsed (#sl-content-end, in
				// Footer.astro). On a network load Chromium otherwise paints the header with
				// an empty content area for a frame, which reads as a flash on every first
				// visit to a page. Standard render-blocking (`rel=expect`); browsers without
				// it ignore the link, and it unblocks anyway when parsing ends.
				{ tag: 'link', attrs: { rel: 'expect', href: '#sl-content-end', blocking: 'render' } },
			],
			customCss: ['./src/styles/custom.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/agentmuxai/agentmux' },
				{ icon: 'discord', label: 'Discord', href: 'https://agentmux.ai/discord' },
				{ icon: 'external', label: 'AgentMux website', href: 'https://agentmux.ai' },
			],
			sidebar: [
				{
					label: 'User Guide',
					collapsed: false,
					items: [
						{ label: 'Overview', slug: 'user-guide' },
						{
							label: 'Getting Started',
							items: [
								{ label: 'Introduction', slug: 'getting-started' },
								{ label: 'Installation', slug: 'installation' },
								{ label: 'AgentMux Headless', slug: 'headless-server' },
								{ label: 'Quickstart', slug: 'quickstart' },
								{ label: 'First Agent Setup', slug: 'first-agent' },
							],
						},
						{
							label: 'Features',
							items: [
								{ label: 'The window', slug: 'window' },
								{ label: 'Workspaces', slug: 'workspaces' },
								{ label: 'Closing and shutting down', slug: 'closing-and-shutting-down' },
								{ label: 'Pane Types', slug: 'pane-types' },{ label: 'Floating panes for agents', slug: 'floating-panes-for-agents' },
								{ label: 'tmux', slug: 'tmux' },
								{ label: 'What the agent pane shows', slug: 'agent-pane-messages' },
								{ label: 'Deep links', slug: 'deep-links' },
								{ label: 'Container agents', slug: 'container-agents' },
								{ label: 'Widget gallery', slug: 'widget-gallery' },
								{ label: 'Your own widgets', slug: 'widgets' },
								{ label: 'Build a widget', slug: 'build-a-widget' },
								{ label: 'Widget API reference', slug: 'widget-api' },
								{ label: 'Browser pane', slug: 'browser-pane' },
								{ label: 'Connectors', slug: 'connectors' },
								{ label: 'AgentMux Cloud', slug: 'agentmux-cloud' },
								{ label: 'Mind', slug: 'memory' },
								{ label: 'Instruction sets', slug: 'instruction-sets' },
								{ label: 'AgentMux file (.abf)', slug: 'abf' },
								{ label: 'Identity & Accounts', slug: 'identity' },
								{ label: 'Fleet', slug: 'fleet' },
								{ label: 'Running multiple instances', slug: 'multi-instance' },
								{ label: 'LAN discovery', slug: 'lan-discovery' },
								{ label: 'Pairing', slug: 'pairing' },
								{ label: 'People', slug: 'people' },
								{ label: 'Jekt v2', slug: 'jekt-v2' },
								{ label: 'History', slug: 'history' },
								{ label: 'Bring your history in', slug: 'move-in' },
								{ label: 'Audit', slug: 'audit' },
								{ label: 'Drone', slug: 'drone' },
								{ label: 'Kanban', slug: 'kanban' },
								{ label: 'Factory pane', slug: 'factory' },
								{ label: 'Set up a factory', slug: 'factory-setup' },
								{ label: 'Chat', slug: 'chat' },
								{ label: 'How agents work together', slug: 'how-agents-work-together' },
								{ label: 'Atlas', slug: 'atlas' },
								{ label: 'The Vault', slug: 'vault' },
								{ label: 'Model routes', slug: 'model-routes' },
								{ label: 'Tower', slug: 'tower' },
								{ label: 'Window appearance', slug: 'window-appearance' },
							],
						},
						{
							label: 'Configuration',
							items: [
								{ label: 'Settings reference', slug: 'settings' },
								{ label: 'settings.json reference', slug: 'settings-json-reference' },
								{ label: 'Configuration guide', slug: 'config' },
								{ label: 'Main menu & command palette', slug: 'main-menu' },
								{ label: 'Keybindings', slug: 'keybindings' },
								{ label: 'Auth flows', slug: 'auth' },
								{ label: 'System Metrics', slug: 'system-metrics' },
							],
						},
						{
							label: 'Help',
							items: [
								{ label: 'Report Issues', slug: 'report-issues' },
							],
						},
					],
				},
				{
					label: 'Security & posture',
					collapsed: false,
					items: [
						{ label: 'Trust model', slug: 'security/trust-model' },
						{ label: 'Data sovereignty', slug: 'security/data-sovereignty' },
						{ label: 'Identity & credential storage', slug: 'security/identity-credential-storage' },
						{ label: 'Network exposure', slug: 'security/network-exposure' },
						{ label: 'Widget security', slug: 'security/widgets' },
						{ label: 'Reactive event bus', slug: 'security/reactive-event-bus' },
						{ label: 'Update model', slug: 'security/update-model' },
					],
				},
				{
					label: 'Internals',
					collapsed: false,
					items: [
						{ label: 'Overview', slug: 'internals' },
						{
							label: 'Architecture',
							items: [
								{ label: 'Architecture overview', slug: 'internals/architecture' },
								{ label: 'Windows, tabs, panes and renderers', slug: 'internals/renderers' },
								{ label: 'The reducer stack', slug: 'internals/reducer-stack' },
								{ label: 'Frontend state model', slug: 'internals/state-model' },
								{ label: 'IPC catalog', slug: 'internals/ipc-catalog' },
								{ label: 'Environment variable contract', slug: 'internals/env-vars' },
								{ label: 'Window Reality Reconciliation', slug: 'internals/wrr' },
								{ label: 'Persistence', slug: 'internals/persistence' },
								{ label: 'Data structure', slug: 'internals/data-structure' },
								{ label: 'Modal system', slug: 'internals/modal-system' },
								{ label: 'Error catalog', slug: 'internals/error-catalog' },
								{ label: 'Clipboard & export', slug: 'internals/clipboard' },
								{ label: 'Zoom system', slug: 'internals/zoom' },
								{ label: 'Interagent event bus', slug: 'internals/interagent-comms' },
								{ label: 'Agent pane virtualization', slug: 'internals/agent-pane-virtualization' },
								{ label: 'Provider CLI integration', slug: 'internals/provider-cli-integration' },
								{ label: 'Conversation overhead', slug: 'internals/conversation-overhead' },
								{ label: 'LAN discovery', slug: 'internals/lan-discovery' },
								{ label: 'Data layout', slug: 'internals/data-layout' },
								{ label: 'Move in', slug: 'internals/move-in' },
								{ label: 'Platform support', slug: 'internals/platform-support' },
							],
						},
						{
							label: 'Building',
							items: [
								{ label: 'Building from source', slug: 'internals/building' },
								{ label: 'Debugging', slug: 'internals/debugging' },
								{ label: 'Terminal latency benchmark', slug: 'internals/terminal-latency-benchmark' },
								{ label: 'Contributing', slug: 'internals/contributing' },
							],
						},
						{
							label: 'API reference',
							items: [
								{ label: 'MuxAPI', slug: 'internals/muxapi' },
								{ label: 'Jekt in AgentMux', slug: 'internals/jekt-protocol' },
								// Generated reference indexes — produced by
								// `npm run build:typedoc` (writes into
								// src/content/docs/api/typescript/) and
								// `npm run build:rust-docs` (writes into
								// public/api/rust/). Both opt-in via
								// `npm run build:full`; default `build` skips
								// them so the docs site iterates without the
								// Rust toolchain or a long typedoc pass.
								{
									label: 'TypeScript API',
									link: '/api/typescript/',
									badge: { text: 'typedoc', variant: 'note' },
								},
								{
									label: 'Rust Crates',
									link: '/api/rust/',
									badge: { text: 'rustdoc', variant: 'note' },
								},
							],
						},
					],
				},
				{ label: 'Glossary', slug: 'glossary' },
			],
		}),
	],
});
