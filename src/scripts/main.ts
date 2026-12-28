/**
 * @scripts/main.ts
 * メインスクリプト
 */
import { themeToggle } from '@scripts/theme';
import { sidebarToggle, sidebarSections, revealCurrentLink } from '@scripts/sidebar';
import { languageSwitch } from '@scripts/languageSwitch';
import { setUpToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { localizeFallbackLinks } from '@scripts/fallbackLinks';
import { setupHeaderSearch } from '@scripts/headerSearch';
import { setupCodeBlockCopy } from '@scripts/codeBlock';
import { setupLightbox } from '@scripts/lightbox';
import { setupTabs } from '@scripts/tabs';

themeToggle();
sidebarToggle();
sidebarSections();
revealCurrentLink();
languageSwitch();
setUpToc();
setupSubpanelDrawer();
localizeFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
setupTabs();
