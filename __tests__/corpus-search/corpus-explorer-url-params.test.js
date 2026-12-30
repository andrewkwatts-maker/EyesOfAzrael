/**
 * corpus-explorer.html's ?q=/?term= URL contract.
 *
 * Every keyword chip a reader can click on an entity page - renderCorpusSearch()
 * in js/components/schema-section-renderer.js, and the "Show more" links in
 * js/components/asset-corpus-search.js - opens this page with `?term=<word>`.
 * handleURLParameters() only ever read `q`, so clicking any of those chips
 * landed on an empty, unfilled search box: the pre-fill silently did nothing.
 * These tests hold the fix (accept `term` as an alias for `q`) in place.
 */

require('../setup');

document.body.innerHTML = `
    <input id="corpus-search-input" />
    <select id="mythology-filter"><option value=""></option><option value="greek">Greek</option></select>
    <select id="collection-filter"><option value=""></option><option value="texts">Texts</option></select>
`;

require('../../js/pages/corpus-explorer.js');

// Set the explorer URL without asking jsdom to navigate.
function setQuery(query) {
    window.history.replaceState(null, '', '/corpus-explorer.html' + query);
}

describe('CorpusExplorerPage.handleURLParameters()', () => {
    let page;

    beforeEach(() => {
        page = new window.CorpusExplorerPage();
        page.performSearch = jest.fn();
        document.getElementById('corpus-search-input').value = '';
    });

    test('pre-fills and searches from ?q= (existing contract, must keep working)', () => {
        setQuery('?q=zeus');
        page.handleURLParameters();

        expect(document.getElementById('corpus-search-input').value).toBe('zeus');
        expect(page.performSearch).toHaveBeenCalledWith('zeus');
    });

    test('pre-fills and searches from ?term= (the alias every entity-page chip actually links with)', () => {
        setQuery('?term=amaterasu');
        page.handleURLParameters();

        expect(document.getElementById('corpus-search-input').value).toBe('amaterasu');
        expect(page.performSearch).toHaveBeenCalledWith('amaterasu');
    });

    test('?q= wins if a link somehow supplies both', () => {
        setQuery('?q=zeus&term=hera');
        page.handleURLParameters();

        expect(page.performSearch).toHaveBeenCalledWith('zeus');
        expect(page.performSearch).not.toHaveBeenCalledWith('hera');
    });

    test('does not call performSearch when neither param is present', () => {
        setQuery('?mythology=greek');
        page.handleURLParameters();

        expect(page.performSearch).not.toHaveBeenCalled();
        expect(page.currentFilters.mythology).toBe('greek');
    });

    test('still applies collection and mythology filters alongside a term search', () => {
        setQuery('?term=osiris&mythology=egyptian&collection=texts');
        page.handleURLParameters();

        expect(page.performSearch).toHaveBeenCalledWith('osiris');
        expect(page.currentFilters.mythology).toBe('egyptian');
        expect(page.currentFilters.collection).toBe('texts');
    });
});
