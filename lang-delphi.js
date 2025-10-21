// Contributed by peter dot kofler at code minus cop dot org

/**
 * @fileoverview
 * Registers a language handler for  Delphi.
 * sources:
 *  keywords:  http://delphi.about.com/od/delphiprogrammingglossary/g/reservedword.htm
 *   
 * To use, include prettify.js and this file in your HTML page.
 * Then put your code in an HTML tag like
 *      <pre class="prettyprint lang-delphi">(my delphi code)</pre>
 *
 * @author peter dot kofler at code minus cop dot org
 */

PR.registerLangHandler(
    PR.createSimpleLexer(
        [ // shortcutStylePatterns
          // 'single-line-string'
          [PR.PR_STRING,        /^\/\*[\s\S]*?(?:\*\/|$)/, null],
          // Whitespace
          [PR.PR_PLAIN,         /^\s+/, null, ' \r\n\t\xA0']
        ],
        [ // fallthroughStylePatterns
          // A cStyleComments comment //
          [PR.PR_COMMENT,        /^\/\/[^\r\n]*/, null],
          [PR.PR_KEYWORD,       /^(?:and|array|as|asm|automated|begin|case|class|const|constructor|destructor|dispinterface|div|do|downto|else|end|except|exports|file|finalization|finally|for|function|goto|if|implementation|in|in|inherited|initialization|interface|is|library|nil|not|object|of|or|out|packed|private|procedure|program|property|protected|publicpublished|raise|record|repeat|resourcestring|set|string|then|to|try|type|unit|until|uses|var|while|with)\b/i, null],
          [PR.PR_LITERAL,       /^(?:true|false|self|nil)/i, null],
          [PR.PR_PLAIN,         /^[a-z][a-z0-9]*/i, null],
          // Literals .0, 0, 0.0 0E13
          [PR.PR_LITERAL,       /^(?:\$[a-f0-9]+|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+\-]?\d+)?)/i,  null, '0123456789'],
          [PR.PR_PUNCTUATION,   /^.[^\s\w\.$@\'\/]*/, null]
        ]),
    ['delphi']);