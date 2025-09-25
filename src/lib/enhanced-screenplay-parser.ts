// Enhanced Screenplay Parser - محلل السيناريو المحسن
// مستخرج من تحليل مجلد srcv مع التحسينات المتقدمة

import type { CSSProperties } from 'react';

// Enhanced dialogue detection and formatting
export interface DialogueBlock {
  characterName: string;
  parentheticals: string[];
  dialogueLines: string[];
  startIndex: number;
  endIndex: number;
}

export interface SceneHeaderParts {
  sceneNum: string;
  timeLocation: string;
  place: string;
  consumedLines: number;
}

// A4 Screenplay Format Styles - معايير تنسيق A4 الإجبارية
export const formatStyles: { [key: string]: CSSProperties } = {
  basmala: {
    textAlign: 'left',
    margin: '0 0 2rem 0',
    fontWeight: 'bold',
    fontSize: '18pt',
    color: 'hsl(var(--primary))',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  'scene-header-container': {
    width: '100%',
    overflow: 'hidden',
    marginBottom: '20px',
    background: 'hsl(var(--muted))',
    padding: '10px',
    borderRadius: '6px'
  },
  'scene-header-top-line': {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    direction: 'rtl',
    fontWeight: 'bold',
    fontSize: '12pt',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  'scene-header-1': {
    fontWeight: 'bold',
    fontSize: '16pt',
    color: 'hsl(var(--primary))'
  },
  'scene-header-2': {
    fontWeight: 'normal',
    fontSize: '14pt',
    color: 'hsl(var(--muted-foreground))'
  },
  'scene-header-3': {
    textAlign: 'center',
    fontWeight: 'bold',
    margin: '0',
    fontSize: '13pt',
    color: 'hsl(var(--foreground))'
  },
  action: {
    textAlign: 'right',
    margin: '0rem 0',
    fontSize: '12pt',
    lineHeight: '1.5',
    color: 'hsl(var(--foreground))',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  'dialogue-block': {
    margin: '15px 0',
    background: 'hsl(var(--accent))',
    padding: '15px',
    borderRadius: '6px'
  },
  'character-name': {
    textAlign: 'center',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    margin: '0rem auto 0 auto',
    width: '2.5in',
    color: 'hsl(var(--primary))',
    fontSize: '12pt',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  parenthetical: {
    textAlign: 'center',
    fontStyle: 'italic',
    margin: '0 auto',
    width: '2.0in',
    color: 'hsl(var(--muted-foreground))',
    fontSize: '11pt',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  'dialogue-text': {
    textAlign: 'center',
    margin: '0 auto 0.3rem auto',
    width: '2.5in',
    lineHeight: '1.2',
    color: 'hsl(var(--foreground))',
    fontSize: '12pt',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  },
  transition: {
    textAlign: 'center',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    margin: '1rem 0',
    color: 'hsl(var(--primary))',
    fontSize: '12pt',
    fontFamily: 'var(--font-arabic), Times New Roman, serif'
  }
};

// Enhanced detection functions
export function isBasmala(line: string): boolean {
  return /^\s*بسم\s+الله\s+الرحمن\s+الرحيم\s*$/.test(line);
}

export function isSceneHeaderStart(line: string): boolean {
  return /^(مشهد|م\.)\s*(\d+)/i.test(line);
}

export function isCharacterName(line: string): boolean {
  const trimmed = line.trim();
  
  // Primary pattern: Arabic name followed by colon
  const match = trimmed.match(/^([\u0600-\u06FF\s()]+)(:|：)/);
  if (match && !containsCommonWords(match[1])) {
    return true;
  }
  
  // Secondary pattern: short Arabic name without common words
  const wordCount = trimmed.split(/\s+/).filter(w => w.length > 0).length;
  if (wordCount <= 3 && 
      trimmed.length <= 30 && 
      trimmed.match(/^[\u0600-\u06FF\s]+$/) !== null &&
      !containsCommonWords(trimmed) &&
      !isLikelyAction(trimmed)) {
    return true;
  }
  
  return false;
}

export function isTransition(line: string): boolean {
  const transitionPatterns = [
    /قطع\s+إلى/i, /انتقال\s+إلى/i, /قطع\./i, /انتقال/i,
    /فيد\s+إلى/i, /فيد\s+من/i, /تلاشي\s+إلى/i, /ذوبان\s+إلى/i,
    /انتهاء/i, /النهاية/i
  ];
  
  return transitionPatterns.some(pattern => pattern.test(line));
}

export function isParenthetical(line: string): boolean {
  return /^\s*\(.*\)\s*$/.test(line);
}

// Helper functions
function containsCommonWords(line: string): boolean {
  const commonWords = [
    'في', 'على', 'من', 'إلى', 'عند', 'مع', 'بعد', 'قبل', 'أمام', 'خلف',
    'يقول', 'تقول', 'يفعل', 'تفعل', 'يذهب', 'تذهب', 'يأتي', 'تأتي',
    'الذي', 'التي', 'هذا', 'هذه', 'ذلك', 'تلك', 'كان', 'كانت',
    'يسير', 'تسير', 'يجلس', 'تجلس', 'يقف', 'تقف', 'ينظر', 'تنظر',
    'أهلاً', 'مرحباً', 'نعم', 'لا', 'حسناً'
  ];
  
  return commonWords.some(word => line.includes(word));
}

function isLikelyAction(line: string): boolean {
  const actionIndicators = [
    'يسير', 'تسير', 'يمشي', 'تمشي', 'يجري', 'تجري',
    'يجلس', 'تجلس', 'يقف', 'تقف', 'ينظر', 'تنظر',
    'يفتح', 'تفتح', 'يغلق', 'تغلق', 'يدخل', 'تدخل',
    'يخرج', 'تخرج', 'يضع', 'تضع', 'يأخذ', 'تأخذ'
  ];
  
  return actionIndicators.some(indicator => line.trim().startsWith(indicator));
}

// Scene header extraction
export function extractSceneHeaderParts(lines: string[], startIndex: number): SceneHeaderParts | null {
  if (startIndex >= lines.length) return null;

  const firstLine = lines[startIndex].trim();
  const sceneMatch = firstLine.match(/^(مشهد|م\.)\s*(\d+)\s*[-–—]?\s*(.*)/i);
  if (!sceneMatch) return null;

  const sceneNum = `${sceneMatch[1]} ${sceneMatch[2]}`;
  const restOfLine = sceneMatch[3] || '';

  let timeLocation = '';
  let place = '';
  let consumedLines = 1;

  // Extract time/location from rest of first line
  const timeLocationMatch = restOfLine.match(/((?:داخلي|خارجي|د\.|خ\.)\s*[-–—]?\s*(?:ليل|نهار|ل\.|ن\.|صباح|مساء|فجر|ظهر)|(?:ليل|نهار|ل\.|ن\.|صباح|مساء|فجر|ظهر)\s*[-–—]?\s*(?:داخلي|خارجي|د\.|خ\.))/i);
  if (timeLocationMatch) {
    timeLocation = timeLocationMatch[0]
      .replace(/[-–—:،]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();

    place = restOfLine.replace(timeLocationMatch[0], '')
      .replace(/^\s*[-–—]?\s*/, '')
      .trim();
  } else {
    place = restOfLine.trim();
  }

  // Collect additional lines as part of place
  let nextLineIndex = startIndex + 1;
  while (nextLineIndex < lines.length) {
    const nextLine = lines[nextLineIndex].trim();

    if (!nextLine || isNewStructuralElement(nextLine)) {
      break;
    }

    place += (place ? ' – ' : '') + nextLine;
    consumedLines++;
    nextLineIndex++;
  }

  return {
    sceneNum,
    timeLocation,
    place,
    consumedLines
  };
}

function isNewStructuralElement(line: string): boolean {
  return (
    isSceneHeaderStart(line) ||
    isTransition(line) ||
    isCharacterName(line) ||
    line.includes('بسم الله الرحمن الرحيم') ||
    isParenthetical(line) ||
    isLikelyAction(line)
  );
}

// Enhanced dialogue extraction
export function extractDialogueBlock(lines: string[], startIndex: number): DialogueBlock | null {
  if (startIndex >= lines.length) return null;
  
  const firstLine = lines[startIndex].trim();
  if (!isCharacterName(firstLine)) return null;
  
  let characterName = '';
  let dialogueOnFirstLine = '';
  const colonMatch = firstLine.match(/:|：/);

  if (colonMatch && colonMatch.index) {
    characterName = firstLine.substring(0, colonMatch.index).trim();
    dialogueOnFirstLine = firstLine.substring(colonMatch.index + 1).trim();
  } else {
    characterName = firstLine;
  }

  const parentheticals: string[] = [];
  const dialogueLines: string[] = [];
  let currentIndex = startIndex + 1;
  
  if (dialogueOnFirstLine) {
    if (isParenthetical(dialogueOnFirstLine)) {
      parentheticals.push(dialogueOnFirstLine);
    } else {
      dialogueLines.push(dialogueOnFirstLine);
    }
  }
  
  // Process subsequent lines
  while (currentIndex < lines.length) {
    const line = lines[currentIndex].trim();
    
    if (!line) {
      let nextNonEmptyIndex = currentIndex + 1;
      while (nextNonEmptyIndex < lines.length && !lines[nextNonEmptyIndex].trim()) {
        nextNonEmptyIndex++;
      }
      
      if (nextNonEmptyIndex >= lines.length) {
        break;
      }
      
      const nextNonEmptyLine = lines[nextNonEmptyIndex].trim();
      
      if (isNewStructuralElement(nextNonEmptyLine)) {
        break;
      }
      
      if (isLikelyContinuation(nextNonEmptyLine)) {
        currentIndex = nextNonEmptyIndex;
        continue;
      } else {
        break;
      }
    }
    
    if (isNewStructuralElement(line)) {
      break;
    }
    
    if (isParenthetical(line)) {
      parentheticals.push(line);
    } else {
      dialogueLines.push(line);
    }
    
    currentIndex++;
  }
  
  return {
    characterName,
    parentheticals,
    dialogueLines,
    startIndex,
    endIndex: currentIndex - 1
  };
}

function isLikelyContinuation(line: string): boolean {
  return !isNewStructuralElement(line) && 
         !isLikelyAction(line) &&
         line.length < 200;
}

// Enhanced HTML generation
export function generateDialogueHTML(block: DialogueBlock): string {
  let html = '<div class="dialogue-block" style="margin: 15px 0; background: hsl(var(--accent)); padding: 15px; border-radius: 6px;">';
  html += `<div class="character-name" style="text-align: center; font-weight: bold; text-transform: uppercase; margin: 0rem auto 0 auto; width: 2.5in; color: hsl(var(--primary));">${escapeHtml(block.characterName)}</div>`;
  
  for (const line of block.dialogueLines) {
    html += `<div class="dialogue-text" style="text-align: center; margin: 0 auto 0.3rem auto; width: 2.5in; line-height: 1.2; color: hsl(var(--foreground));">${escapeHtml(line)}</div>`;
  }
  
  for (const parenthetical of block.parentheticals) {
    html += `<div class="parenthetical" style="text-align: center; font-style: italic; margin: 0 auto; width: 2.0in; color: hsl(var(--muted-foreground));">${escapeHtml(parenthetical)}</div>`;
  }
  
  html += '</div>';
  return html;
}

// Utility functions
export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function styleObjectToString(style: CSSProperties | null | undefined): string {
  if (!style) return '';
  return Object.entries(style).map(([key, value]) => {
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    return `${cssKey}: ${value}`;
  }).join('; ');
}

// Enhanced main parsing function
export function enhancedParseAndFormat(text: string): string {
  if (!text) return '';

  const lines = text.split('\n');
  let formattedHTML = '';
  let currentCharacter: string | null = null;
  
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx].trim();

    if (!line) {
      formattedHTML += `<div class="action"><br></div>`;
      continue;
    }

    // 1) Basmala detection
    if (isBasmala(line)) {
      formattedHTML += `<div class="basmala" style="${styleObjectToString(formatStyles.basmala)}">${escapeHtml(line)}</div>`;
      currentCharacter = null;
      continue;
    }

    // 2) Scene Header with enhanced formatting
    if (isSceneHeaderStart(line)) {
      const parts = extractSceneHeaderParts(lines, idx);
      if (parts) {
        const { sceneNum, timeLocation, place, consumedLines } = parts;
        
        formattedHTML += `
          <div class="scene-header-container" style="${styleObjectToString(formatStyles['scene-header-container'])}">
            <div class="scene-header-top-line" style="${styleObjectToString(formatStyles['scene-header-top-line'])}">
              <span class="scene-header-1" style="${styleObjectToString(formatStyles['scene-header-1'])}">${escapeHtml(sceneNum)}</span>
              <span class="scene-header-2" style="${styleObjectToString(formatStyles['scene-header-2'])}">${escapeHtml(timeLocation)}</span>
            </div>
            ${place ? `<div class="scene-header-3" style="${styleObjectToString(formatStyles['scene-header-3'])}">${escapeHtml(place)}</div>` : ''}
          </div>`;
        
        idx += (consumedLines - 1);
        currentCharacter = null;
        continue;
      }
    }

    // 3) Transition detection
    if (isTransition(line)) {
      formattedHTML += `<div class="transition" style="${styleObjectToString(formatStyles.transition)}">${escapeHtml(line)}</div>`;
      currentCharacter = null;
      continue;
    }

    // 4) Character name detection with enhanced dialogue handling
    if (isCharacterName(line)) {
      const dialogueBlock = extractDialogueBlock(lines, idx);
      if (dialogueBlock) {
        formattedHTML += generateDialogueHTML(dialogueBlock);
        idx = dialogueBlock.endIndex;
        currentCharacter = dialogueBlock.characterName;
        continue;
      }
    }

    // 5) Standalone parenthetical
    if (isParenthetical(line)) {
      formattedHTML += `<div class="parenthetical" style="${styleObjectToString(formatStyles.parenthetical)}">${escapeHtml(line)}</div>`;
      continue;
    }

    // 6) Default to action
    formattedHTML += `<div class="action" style="${styleObjectToString(formatStyles.action)}">${escapeHtml(line)}</div>`;
    currentCharacter = null;
  }
  
  return formattedHTML;
}

// Export enhanced parser as default
export default {
  enhancedParseAndFormat,
  isBasmala,
  isSceneHeaderStart,
  isCharacterName,
  isTransition,
  isParenthetical,
  extractSceneHeaderParts,
  extractDialogueBlock,
  generateDialogueHTML,
  formatStyles,
  escapeHtml,
  styleObjectToString
};