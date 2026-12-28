/**
 * @i18n/eo.ts
 * Esperanta traduka dosiero
 */

import { eoCustom } from './eo.custom';
import type { TranslationKey } from './keys';

export const eo = {
    'lang.name': 'Esperanto',
    'lang.locale': 'eo',
    'og.locale': 'eo_EO',

    'header.skip': 'Salti al ĉefa enhavo',
    'header.sidebar.toggle': 'Baskuligi flankan strion',
    'header.menu.toggle': 'Baskuligi serĉon kaj menuon',
    'header.theme.toggle': 'Baskuligi temon',
    'header.language.select': 'Elekti lingvon',
    'header.nav.title': 'Navigado',
    'header.nav.home': 'Hejmo',
    'header.nav.category': 'Kategorio',
    'header.nav.tag': 'Etikedoj',
    'header.nav.graph': 'Grafiko',
    
    'search.title': 'Serĉi',
    'search.description': 'Serĉa paĝo',
    'search.placeholder': 'Serĉi',
    'search.clear': 'Klari',
    'search.label': 'Serĉi en la vikio',
    'search.loading': 'Serĉas…',
    'search.error': 'Ne eblis ŝargi la serĉindekson.',
    'search.noResults': 'Neniuj kongruaj paĝoj.',
    'search.resultsCount': '{count} paĝoj trovitaj.',
    'search.resultsCountOne': '{count} paĝo trovita.',
    'search.resultsCountPaged': '{count} paĝoj trovitaj. Montras paĝojn {start} al {end}.',
    'search.pagination': 'Paĝo de serĉrezultoj',
    'search.pagination.prev': 'Antaŭa',
    'search.pagination.next': 'Sekva',
    'search.pagination.page': 'Paĝo {page}',
    'search.viewAll': 'Vidi ĉiujn rezultojn',

    'sidebar.nav.title': 'Flanka Strio',
    'sidebar.quickLinks': 'Rapidaj Ligiloj',
    'sidebar.home': 'Hejmo',
    'sidebar.category': 'Kategorio',
    'sidebar.tag': 'Etikedoj',
    'sidebar.graph': 'Grafiko',
    'sidebar.pages': 'Paĝoj',
    'sidebar.recent': 'Lastaj Ĝisdatigoj',
    
    'fallback.notice': 'Ĉi tiu paĝo ankoraŭ ne havas esperantan tradukon.',
    'fallback.badge': 'Ne tradukita',
    
    'breadcrumb.label': 'Navigada vojo',
    
    'meta.nocategory': 'Neniu kategorio',
    
    'meta.created': 'Kreita',
    'meta.updated': 'Ĝisdatigita',

    'comments.title': 'Komentoj',
    'comments.giscus.notice': 'GitHub-konto necesas por afiŝi. Komentoj publikiĝas en GitHub Discussions.',

    'talk.title': 'Redakta diskuto',
    'talk.notice': 'Ĉi tiu paĝo estas loko, kie redaktantoj diskutas pri plibonigo de la artikolo. Ĝi ne estas komentsekcio por legantoj. Afiŝoj iras laŭ la sama vojo kiel artikolaj redaktoj (CMS / pull request).',
    'talk.backToArticle': 'Reen al la artikolo',
    'talk.link': 'Redakta diskuto',
    'talk.link.unresolved': 'Redakta diskuto ({count} nesolvitaj)',
    'talk.link.none': 'Redakta diskuto (ankoraŭ neniuj temoj)',
    'talk.empty': 'Ankoraŭ neniuj temoj.',
    'talk.create': 'Por komenci diskuton, kreu la sekvan dosieron. Vi ankaŭ povas krei ĝin el la kolekto de redakta diskuto en la CMS.',
    'talk.resolved': 'Solvita',
    'talk.posts': '{count} afiŝoj',

    'code.copy': 'Kopii',
    'code.copied': 'Kopiita',
    'code.copyFailed': 'Kopiado malsukcesis',

    'lightbox.open': 'Pligrandigi bildon',
    'lightbox.close': 'Fermi',
    'lightbox.prev': 'Antaŭa bildo',
    'lightbox.next': 'Sekva bildo',
    
    'subpanel.open': 'Malfermi enhavtabelon',
    'subpanel.close': 'Fermi enhavtabelon',

    'graph.title': 'Grafiko',
    'graph.description': 'Grafika paĝo',
    'graph.loading': 'Ŝargado...',
    'graph.empty': 'Neniu datumo por montri',
    'graph.error': 'Ne eblis ŝargi la grafikon',
    'graph.control.zoomIn': 'Zomi',
    'graph.control.zoomOut': 'Malzomi',
    'graph.control.fit': 'Adapti',
    'graph.control.color': 'Kolora reĝimo',
    'graph.mini.title': 'Grafiko',
    'graph.mini.empty': 'Neniu datumo por montri',
    'graph.mini.error': 'Ne eblis ŝargi la grafikon',
    'graph.legend.page': 'Paĝo',
    'graph.legend.current': 'Nuna',
    'graph.legend.missing': 'Mankanta',

    'toc.title': 'Enhavtabelo',
    
    'homepage.title': 'Hejmo',
    'homepage.description': 'Hejma paĝo',
    'homepage.recent': 'Lastaj ĝisdatigoj',

    'count.pages': 'paĝo(j)',
    'count.categories': 'kategorio(j)',
    'count.tags': 'etikedo(j)',
    
    'category-page.title': 'Kategorio',
    'category-page.description': 'Kategoria paĝo',
    'category-page.direct-pages': 'Rektaj paĝoj',

    'tagpage.title': 'Etikedo',
    'tagpage.description': 'Etikeda paĝo',

    'pages.title': 'Paĝoj',
    'pages.description': 'Paĝa listo',
    'pages.filterByTag': 'Filtri per etikedo',
    'pages.clearFilters': 'Viŝi filtrilojn',
    'pages.sort': 'Ordigi laŭ',
    'pages.sort.title': 'Titolo',
    'pages.sort.created': 'Kreita',
    'pages.sort.updated': 'Ĝisdatigita',
    'pages.sort.asc': 'Kreskante',
    'pages.sort.desc': 'Malkreskante',

    '404.title': '404',
    '404.description': 'Paĝo ne trovita',
    
    ...eoCustom
} satisfies Record<TranslationKey, string>;