# test/pages/

The tests of `internal/pages`: a package's pages read and checked, on packages written for it.

## Tests

- **a package every rule holds on: none, each of its pages checked, modules/node_modules/ apart**: a package with folders without a page, a module, how-tos and a See also.
- **a page read: its one-liner, its summary, its sections, its two lists of links, its known issues, its mark**: each field, a heading and a known issue in a code block neither, the mark apart from another known issue; a full stop in inline code, a code block before the prose.
- **oneliner: one sentence ending in a full stop, at most 120 characters, no parentheses**: each broken, its length at the limit held.
- **summary: at most 100 words, a table's lines not counted**: at the limit and over it, a table beside.
- **sections: at most three words, no punctuation but an apostrophe, or a file's name**: a title of four words, one of each mark, an apostrophe and a file's name held.
- **transient: no reference to where it was made**: a folder of its notes and a mention, said together.
- **links: the menu first, each link to one of the nearest pages below, a folder without a page passed over; no page linking below without a menu**: each broken: not first, a page not there, an ancestor, a page beside, a page twice, no link, a page passed over, a link without a menu, one in code no link.
- **one form: in ## Links and ## See also a link a line of its own; any other form, or a second section, a problem**: each other form in both sections, a second link on a good line, a second section, a link in code none.
- **reached: a menu leads to every page from README.md, said on its own page; a carried module without a page, on modules/README.md**: a page no menu leads to and the one below it, a module without a page.
- **included: the package's list but itself, in deploy order; a list that cannot be read, said**: held, absent, out of order, without a list, two lists that cannot be read.
- **see-also: the last section, each link to a how-to that is there; none on a page under modules/**: each broken: not last, a how-to not there, pages that are not how-tos, no link, a module's page.
- **report: no link to a report file**: its two files said, the folder's page and a link in code not.
- **dormant: a marked page and every page below it not judged, a link to it still checked; judged again once the mark is gone**: a bad page below the mark, the mark read by path, the mark deleted.
- **a link's target: the page it leads to, a folder's or a file's, there or not**: from the package's page and from one below, up and down.
