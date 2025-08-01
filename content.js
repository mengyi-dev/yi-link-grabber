// This script is injected into the target webpage.

(() => {
    // Find all anchor tags on the page.
    const anchorTags = document.querySelectorAll('a');

    // Extract the 'href' attribute from each tag.
    // The 'href' property on the element itself returns the full, absolute URL.
    const links = Array.from(anchorTags)
        .map(a => a.href)
        .filter(href => href && (href.startsWith('http') || href.startsWith('https')));

    // Return the list of links as the result of the script execution.
    return links;
})();