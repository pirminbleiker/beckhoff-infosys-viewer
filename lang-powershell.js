// Copyright (C) 2013 Google Inc.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview
 * Registers a language handler for powershell
 *
 * To use, include prettify.js and this file in your HTML page.
 * Then put your code in an HTML tag like
 *      <pre class="prettyprint lang-powershell"></pre>
 *
 *
 * http://www.microsoft.com/en-us/download/confirmation.aspx?id=9706 defines the
 * powershell grammar lexical grammar.
 *
 * @author mgetz@leetsoftwerx.com
  [PR['PR_TYPE'],        /^(?:[As ]?[A-Z]+[a-z][A-Za-z_$@0-9]*|\w+_t\b)/, null],
  [PR.PR_TYPE,/^(?:[type|new|add]?(\-.*(?:eq|ne|g(?:e|t)|l(?:e|t)|i(?:g(?:e|t)|l(?:e|t)|ne|eq)|c(?:g(?:e|t)|l(?:e|t)|ne|eq))))\s*([^\s])/i,null]
  [PR.PR_TYPE,/^(?:[\s-]?[A-Z]+[a-z][A-Za-z_$@0-9]|\w+_t\b)/i,null]
*/
  PR.registerLangHandler(
    PR.createSimpleLexer(
        [ // shortcutStylePatterns
          // "single-line-string"
          [PR.PR_STRING,        /^(?:["'](?:[^\\"'\r\n]|\\.)*(?:"|'|$))/, null, '"\''],
          // Whitespace
          //[PR.PR_PLAIN,         /^\s+/, null, ' \r\n\t\xA0']
          [PR.PR_PLAIN,/^[\t\n\r \xA0]+/,null,'\t\n\r \xA0']
        ],
        [ // fallthroughStylePatterns
          // mathes all? powershell comment patterns ( #comment goes here..., <# comment #>)
          [PR.PR_COMMENT,       /^(<#)?([\r\n].*?[\r\n](#>))|<#[^\r\n\t]*(?:#>|$)|#[^\r\n]*/, null],
          [PR.PR_KEYWORD,       /^(?:begin|break|catch|class|continue|data|define|do|dynamic|param|else|elseif|end|exit|filter|finally|for|foreach|from|function|if|in|param|process|return|switch|throw|trap|try|until|using|var|while)\b\s/i, null],
          //[PR.PR_TYPE,          /(\[.+\])|(Add|ConvertTo|Format|Get|New)?(-.+?)\b\s/i,null],
          //[PR.PR_TAG,           /^(?:\{|\}|\(|\)|\[|\])/, null],
          [PR.PR_PLAIN,         /^[A-Z][A-Z0-9]?(?:\$|%)?/i, null],
          // Literals .0, 0, 0.0 0E13
          [PR.PR_LITERAL,       /^(?:\d+|0x[\da-f]+)l?(?:kb|mb|gb|tb|pb)?\b/i,null,'0123456789'],
          [PR.PR_DECLARATION,   /^(?:(?:\$|@)(?:[_\$\^\?]|\w+))\b/, null],
          
          [PR.PR_PUNCTUATION,   /^(?:\{|\}|\(|\)|\[|\])|.[^\s\w\.$%"']*/, null]
          // [PR.PR_PUNCTUATION,   /^[-,:;!<>=\+^\/\*]+/]
        ]),
    ['powershell','posh', 'ps1']);
