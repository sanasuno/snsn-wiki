/**
 * @scripts/main.ts
 * メインスクリプト
 */
import { setupThemeToggle } from '@scripts/theme';
import { setupSidebarToggle, setupSidebarSections, setupRevealCurrentLink } from '@scripts/sidebar';
import { setupLanguageSwitch } from '@scripts/language-switch';
import { setupToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { setupFallbackLinks } from '@scripts/fallback-links';
import { setupHeaderSearch } from '@scripts/header-search';
import { setupCodeBlockCopy } from '@scripts/code-block';
import { setupLightbox } from '@scripts/lightbox';
import { setupTabs } from '@scripts/tabs';
import { setupDatatables } from '@scripts/datatable';

setupThemeToggle();
setupSidebarToggle();
setupSidebarSections();
setupRevealCurrentLink();
setupLanguageSwitch();
setupToc();
setupSubpanelDrawer();
setupFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
setupTabs();
setupDatatables();
