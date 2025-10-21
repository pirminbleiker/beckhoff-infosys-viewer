// Copyright (C) 2006 Google Inc.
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

// derived from work at the lang-"pascal.js" file by peter dot kofler at code minus cop dot org


/**
 * @fileoverview
 * Registers a language handler for IEC61131-3 Structured Text (ST).
 * Source: http://infosys.beckhoff.de/content/1033/tc3_plc_intro/html/programmingconventionstc3.htm?id=13267
  
 *
 * To use, include prettify.js and this file in your HTML page.
 * Then put your code in an HTML tag like
 *      <pre class="prettyprint lang-st">(ST code)</pre>
 */

PR.registerLangHandler(
    PR.createSimpleLexer(
        [ // shortcutStylePatterns
          // 'single-line-string'
          // tc3 use the same coloration for string literals and other literals
          // other wise use PR_STRING
          [PR.PR_LITERAL,        /^(?:\'(?:[^\']|\\.)*(?:\'|$))/, null, '\''],
          [PR.PR_LITERAL,        /^(?:\"(?:[^\"]|\\.)*(?:\"|$))/, null, '\"'],
          // Whitespace
          [PR.PR_PLAIN,         /^\s+/, null, '\r\n\t\xA0']
        ],
        [ 
          // fallthroughStylePatterns
          // handle st pragmas as comment, pragmas as compiler, linker directives not as source program content
          [PR.PR_COMMENT,         /^\s*?\{.+?(?:\}|$)/],
          // A cStyleComments comment (* *)
          [PR.PR_COMMENT,       /^\(\*[\s\S]*?(?:\*\)|$)|\/\/[^\r\n]*/, null],
          // mark casted literals
          [PR.PR_LITERAL,       /^(?:__UXINT|__XINT|__XWORD|BIT|BOOL|BYTE|DATE|DINT|DWORD|DT|INT|LDATE|LDT|LINT|LREAL|LTIME|LTOD|LWORD|REAL|SINT|STRING|TIME|TIME_OF_DAY|TOD|UDINT|UINT|ULINT|USINT|WORD|WSTRING)#[-]*[0-9a-z_\.]+/i, null],
          //Keywords: flow control and structure
          [PR.PR_KEYWORD,       /^\b(?:ABSTRACT|ACTION|ANY_TYPE|AT|CASE|CONSTANT|DO|ELSE|ELSIF|EXTENDS|END_ACTION|END_ANY_TYPE|END_CASE|END_FOR|END_FUNCTION|END_FUNCTION_BLOCK|END_IF|END_PROGRAM|END_REPEAT|END_STRUCT|END_TYPE|END_UNION|END_VAR|END_WHILE|FOR|FUNCTION|FUNCTION_BLOCK|IF|IMPLEMENTS|INTERFACE|INTERNAL|METHOD|OF|PARAMS|PERSISTANT|PERSISTENT|PRIVATE|PROGRAM|PROPERTY|PROTECTED|PUBLIC|REFERENCE|REPEAT|RETAIN|RETURN|STRUCT|SUPER|THEN|THIS|TO|TYPE|UNION|UNTIL|VAR|VAR_CONFIG|VAR_EXTERNAL|VAR_GLOBAL|VAR_IN_OUT|VAR_INST|VAR_INPUT|VAR_OUTPUT|VAR_STAT|VAR_TEMP|WHILE)\b/i,null],
          // special handling of expressaions word boundary (\b) fails --> use the \W boundary
          [PR.PR_KEYWORD,       /(?:BY)\W/, null],
          //Keywords: generic Datatypes
          [PR.PR_KEYWORD,       /^\b(?:__UXINT|__XINT|__XWORD|ARRAY|BIT|BOOL|BYTE|DATE|DINT|DT|DWORD|INT|LDATE|LDT|LINT|LREAL|LTIME|LTOD|LWORD|POINTER|REAL|SINT|STRING|TIME|TIME_OF_DAY|TOD|UDINT|UINT|ULINT|USINT|WORD|WSTRING)\b/i,null],
          // system funtions and operators: 
          [PR.PR_KEYWORD,       /\b(?:__DELETE|__ISVALIDREF|__NEW|__QUERYINTERFACE|__QUERYPOINTER|ABS|ACOS|ADD|ADR|AND|ANDN|AND_THEN|ASIN|ATAN|BITADR|CAL|COS|DIV|EQ|EXP|EXPT|GE|GT|INDEXOF|LIMIT|LD|LE|LN|LOG|LT|MAX|MIN|MOD|MOVE|MUL|MUX|NE|NOT|OR|OR_ELSE|ORN|ROL|ROR|SEL|SHL|SHR|SIN|SIZEOF|SQRT|ST|SUB|TAN|TRUNC|XOR|XORN)\b/i,null],
          [PR.PR_LITERAL,       /^([0-9]{1,5}#[a-f_0-9]{1,}|t#[0-9ms]{1,}|\btrue\b|\bfalse\b)/i, null],
          [PR.PR_PLAIN,         /^[a-z_][a-z0-9]*[^(_|(ABS|ACOS|ADR|AND|ASIN|ATAN|COS|EXP|EXPT|INDEXOF|LIMIT|LN|LOG|MAX|MIN|MOD|MUX|NOT|OR|ROL|ROR|SEL|SHL|SHR|SIN|SIZEOF|SQRT|TAN|TRUNC|XOR)]/i, null],
          // Literals .0, 0, 0.0 0E13
          [PR.PR_LITERAL,       /^(?:(?:\d+(?:\d*)?(?:e[+-]?\d+)))/i,  null, '0123456789'],
          [PR.PR_DECLARATION, /(%[IMQ]{1}[XBWD\*]{0,1}(\d*\.{0,1})*)/, null],
          [PR.PR_LITERAL,       /^\d+\.\d(E)*|\d+/,null]
          //[PR.PR_PUNCTUATION,   /^.[^\(\)\[\]\s\w\.{1,2}\:\=\'\/\\;$@]*/, null]
        ]),
    ['st']);