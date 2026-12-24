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
				Sidebar: './src/components/Sidebar.astro',
			},
			head: [
				{ tag: 'meta', attrs: { name: 'color-scheme', content: 'dark light' } },
				// The header wordmark's font (public/fonts), fetched with the page and not after the CSS names it.
				{ tag: 'link', attrs: { rel: 'preload', href: '/fonts/archivo-latin-wdth-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
				// The menu, heading and code typeface, for the same reason.
				{ tag: 'link', attrs: { rel: 'preload', href: '/fonts/jetbrains-mono-nl-regular.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
				{ tag: 'link', attrs: { rel: 'preload', href: '/fonts/jetbrains-mono-nl-bold.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
				{ tag: 'style', content: ':root{background:#0a0b0c}@media(prefers-color-scheme:light){:root{background:#fffcf0}}' },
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
			// Code blocks: square and flat, like the rest (src/styles/custom.css).
			expressiveCode: {
				styleOverrides: {
					borderRadius: '0',
					borderColor: 'var(--am-edge)',
					codeBackground: 'var(--am-raised)',
					frames: { frameBoxShadowCssValue: 'none' },
				},
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/agentmuxai/agentmux' },
				{ icon: 'discord', label: 'Discord', href: 'https://agentmux.ai/discord' },
				{ icon: 'external', label: 'AgentMux website', href: 'https://agentmux.ai' },
			],
			// The menu. A page is listed by its slug alone, so its label is always the page's own title. Every page is here
			// once. A group holds about eight links at most; above that it gets a second level, never a third. Every group
			// starts closed except the one holding the page being read; what a reader opens or closes is remembered by the group's
			// label (src/components/Sidebar.astro), so renaming a group forgets that for it.
			sidebar: [
				{
					label: 'Getting started',
					collapsed: true,
					items: [
						'user-guide',
						'getting-started',
						'installation',
						'quickstart',
						'first-agent',
					],
				},
				{
					label: 'Agents',
					collapsed: true,
					items: [
						'agent-pane-messages',
						'fleet',
						'how-agents-work-together',
						'container-agents',
						'instruction-sets',
						'model-routes',
						'abf',
					],
				},
				{
					label: 'Windows and panes',
					collapsed: true,
					items: [
						{
							label: 'Window and workspaces',
							collapsed: true,
							items: [
								'window',
								'workspaces',
								'window-appearance',
								'main-menu',
								'keybindings',
								'deep-links',
								'closing-and-shutting-down',
							],
						},
						{
							label: 'Panes',
							collapsed: true,
							items: [
								'pane-types',
								'browser-pane',
								'floating-panes-for-agents',
								'tmux',
								'system-metrics',
							],
						},
					],
				},
				{
					label: 'Planning and automation',
					collapsed: true,
					items: [
						'kanban',
						'drone',
						'factory',
						'factory-setup',
						'atlas',
						'chat',
					],
				},
				{
					label: 'Memory and history',
					collapsed: true,
					items: [
						'memory',
						'history',
						'move-in',
						'audit',
					],
				},
				{
					label: 'Accounts and secrets',
					collapsed: true,
					items: [
						'connectors',
						'identity',
						'auth',
						'vault',
					],
				},
				{
					label: 'Computers and people',
					collapsed: true,
					items: [
						'agentmux-cloud',
						'headless-server',
						'lan-discovery',
						'pairing',
						'people',
						'jekt-v2',
						'multi-instance',
						'tower',
					],
				},
				{
					label: 'Widgets',
					collapsed: true,
					items: [
						'widget-gallery',
						'widgets',
						'build-a-widget',
						'widget-api',
					],
				},
				{
					label: 'Settings',
					collapsed: true,
					items: [
						'config',
						'settings',
						'settings-json-reference',
					],
				},
				{
					label: 'Security',
					collapsed: true,
					items: [
						'security/trust-model',
						'security/data-sovereignty',
						'security/identity-credential-storage',
						'security/network-exposure',
						'security/widgets',
						'security/reactive-event-bus',
						'security/update-model',
					],
				},
				{
					label: 'Internals',
					collapsed: true,
					items: [
						'internals',
						{
							label: 'Architecture',
							collapsed: true,
							items: [
								'internals/architecture',
								'internals/renderers',
								'internals/reducer-stack',
								'internals/state-model',
								'internals/ipc-catalog',
								'internals/env-vars',
								'internals/error-catalog',
								'internals/platform-support',
							],
						},
						{
							label: 'Window and panes',
							collapsed: true,
							items: [
								'internals/wrr',
								'internals/modal-system',
								'internals/zoom',
								'internals/clipboard',
								'internals/agent-pane-virtualization',
							],
						},
						{
							label: 'Stored data',
							collapsed: true,
							items: [
								'internals/data-structure',
								'internals/data-layout',
								'internals/persistence',
								'internals/move-in',
							],
						},
						{
							label: 'Agents and messages',
							collapsed: true,
							items: [
								'internals/provider-cli-integration',
								'internals/conversation-overhead',
								'internals/interagent-comms',
								'internals/jekt-protocol',
								'internals/lan-discovery',
							],
						},
						{
							label: 'Building',
							collapsed: true,
							items: [
								'internals/building',
								'internals/debugging',
								'internals/terminal-latency-benchmark',
								'internals/contributing',
							],
						},
						{
							label: 'API reference',
							collapsed: true,
							items: [
								'internals/muxapi',
								// Generated reference indexes, made by `npm run build:typedoc` (into src/content/docs/api/typescript/) and
								// `npm run build:rust-docs` (into public/api/rust/). Both only with `npm run build:full`: the default `build`
								// skips them, so the site can be worked on without the Rust toolchain or a long typedoc pass.
								{ label: 'TypeScript API', link: '/api/typescript/', badge: { text: 'typedoc', variant: 'note' } },
								{ label: 'Rust crates', link: '/api/rust/', badge: { text: 'rustdoc', variant: 'note' } },
							],
						},
					],
				},
				'glossary',
				'report-issues',
			],
		}),
	],
});
