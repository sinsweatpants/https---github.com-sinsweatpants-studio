// Advanced Pagination Engine - محرك الترقيم المتقدم
// مستخرج من تحليل مجلد srcv مع تحسينات A4

type BuildFn = () => HTMLElement;

interface PageRefs {
  page: HTMLElement;
  content: HTMLElement;  // .page-content
  footer: HTMLElement;   // .page-footer
}

function outerHeight(el: HTMLElement): number {
  const r = el.getBoundingClientRect().height;
  const cs = window.getComputedStyle(el);
  return r + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
}

function createPage(pageNo: number): PageRefs {
  const page = document.createElement('div');
  page.className = 'page';
  page.style.cssText = `
    width: 210mm;
    height: 297mm;
    background: white;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    position: relative;
    overflow: hidden;
    page-break-after: always;
  `;

  const content = document.createElement('div');
  content.className = 'page-content';
  content.style.cssText = `
    padding: 1in 1in 1in 1.5in;
    height: calc(297mm - 2in);
    overflow: hidden;
    direction: rtl;
    box-sizing: border-box;
    font-family: var(--font-arabic), 'Times New Roman', serif;
    font-size: 12pt;
    line-height: 1.5;
  `;

  const footer = document.createElement('div');
  footer.className = 'page-footer';
  footer.style.cssText = `
    position: absolute;
    bottom: 0.5in;
    left: 1in;
    font-size: 10pt;
    color: #666;
    font-family: var(--font-arabic);
    z-index: 10;
  `;
  footer.textContent = String(pageNo);

  page.appendChild(content);
  page.appendChild(footer);

  return { page, content, footer };
}

/** شريط الفاصل الأصفر بين الصفحات */
function createSeparator(): HTMLElement {
  const sep = document.createElement('div');
  sep.className = 'page-separator';
  sep.style.cssText = `
    height: 20px;
    background: linear-gradient(90deg, #fbbf24, #f59e0b);
    margin: 10px 0;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  `;
  return sep;
}

export class AdvancedPaginationEngine {
  private host: HTMLElement;
  private pages: PageRefs[] = [];
  private current!: PageRefs;
  private pageNo = 0;
  private afterPageCreated?: (page: PageRefs) => void;

  constructor(host: HTMLElement, onPageCreated?: (page: PageRefs) => void) {
    this.host = host;
    this.afterPageCreated = onPageCreated;
    this.addPage(/*first*/ true);
  }

  private addPage(isFirst = false) {
    const page = createPage(++this.pageNo);
    if (!isFirst) {
      // أدخل فاصلًا مرئيًا قبل الصفحة الجديدة
      this.host.appendChild(createSeparator());
    }
    this.host.appendChild(page.page);
    this.pages.push(page);
    this.current = page;
    this.afterPageCreated?.(page);
  }

  /** مساحة الكتابة الفعلية المتاحة الآن داخل الصفحة الجارية */
  private remainingHeight(): number {
    const content = this.current.content;
    const rect = content.getBoundingClientRect();
    const total = rect.height;

    let used = 0;
    for (const child of Array.from(content.children)) {
      used += outerHeight(child as HTMLElement);
    }
    // هامش دقّة صغير لمنع قص بيكسل
    return Math.max(0, total - used - 0.5);
  }

  /** أدخل عقدة واحدة مع كسر تلقائي إن لزم */
  appendBlock(build: BuildFn) {
    const probe = build();

    // أدخل مؤقتًا للقياس
    this.current.content.appendChild(probe);

    // انتظر الخطوط إن لزم لضمان قياس صحيح
    if ((document as any).fonts?.ready) {
      // عدم await خارجيًا كي لا يجمّد الخيط إن لم تكن مدعومة
      (document as any).fonts.ready.catch(() => {});
    }

    const H = outerHeight(probe);
    const rem = this.remainingHeight();

    if (H > rem && this.current.content.children.length > 1) {
      // لا يتسع: انقل للصفحة التالية
      this.current.content.removeChild(probe);
      this.addPage();
      this.current.content.appendChild(probe);
    }
  }

  /**
   * إدراج فقرة قابلة للتجزئة (حوار طويل/وصف طويل).
   * تقسم النص على حدود الكلمات ثنائيًّا للوصول لأكبر جزء يلائم الصفحة.
   */
  appendTextParagraph(rawText: string, className: string) {
    const words = rawText.split(/\s+/);
    let lo = 0, hi = words.length, best = 0;

    const build = (cnt: number) => {
      const el = document.createElement('div');
      el.className = className;
      el.textContent = words.slice(0, cnt).join(' ');
      return el;
    };

    // جرّب ملاءمة على الصفحة الحالية
    const rem = this.remainingHeight();
    if (rem <= 0) {
      this.addPage();
    }

    // بحث ثنائي لأكبر مقطع يلائم الصفحة
    while (lo <= hi) {
      const mid = ((lo + hi) >> 1);
      const probe = build(mid);
      this.current.content.appendChild(probe);

      const H = outerHeight(probe);
      const fits = H <= this.remainingHeight() + H; // قياس بعد الإدراج
      this.current.content.removeChild(probe);

      if (fits) { best = mid; lo = mid + 1; }
      else { hi = mid - 1; }
    }

    // أدخل الجزء الملائم
    if (best > 0) {
      const part = build(best);
      this.appendBlock(() => part);
    }

    // الباقي إلى صفحة/صفحات لاحقة
    const rest = words.slice(best).join(' ').trim();
    if (rest) {
      this.addPage();
      this.appendTextParagraph(rest, className);
    }
  }

  /** إنشاء ترويسة مشهد مع التوزيع الصحيح */
  appendSceneHeader(sceneNum: string, timeLocation: string, place?: string) {
    this.appendBlock(() => {
      const wrap = document.createElement('div');
      wrap.className = 'scene-header-container';
      wrap.style.cssText = `
        width: 100%;
        overflow: hidden;
        margin-bottom: 20px;
        background: hsl(var(--muted));
        padding: 10px;
        border-radius: 6px;
      `;

      const top = document.createElement('div');
      top.className = 'scene-header-top-line';
      top.style.cssText = `
        display: flex;
        justify-content: space-between;
        width: 100%;
        direction: rtl;
      `;

      const s1 = document.createElement('span');
      s1.className = 'scene-header-1';
      s1.style.cssText = `
        font-weight: bold;
        font-size: 16pt;
        color: hsl(var(--primary));
      `;
      s1.textContent = sceneNum;

      const s2 = document.createElement('span');
      s2.className = 'scene-header-2';
      s2.style.cssText = `
        font-weight: normal;
        font-size: 14pt;
        color: hsl(var(--muted-foreground));
      `;
      s2.textContent = timeLocation;

      top.appendChild(s1);
      top.appendChild(s2);
      wrap.appendChild(top);

      if (place) {
        const s3 = document.createElement('div');
        s3.className = 'scene-header-3';
        s3.style.cssText = `
          text-align: center;
          font-weight: bold;
          margin: 0;
          font-size: 13pt;
          color: hsl(var(--foreground));
        `;
        s3.textContent = place;
        wrap.appendChild(s3);
      }

      return wrap;
    });
  }

  /** إضافة انتقال في المنتصف */
  appendTransition(text: string) {
    this.appendBlock(() => {
      const tr = document.createElement('div');
      tr.className = 'transition';
      tr.style.cssText = `
        text-align: center;
        font-weight: bold;
        text-transform: uppercase;
        margin: 1rem 0;
        color: hsl(var(--primary));
      `;
      tr.textContent = text;
      return tr;
    });
  }

  /** إضافة حوار مع اسم الشخصية */
  appendDialogue(character: string, dialogue: string, parenthetical?: string) {
    this.appendBlock(() => {
      const char = document.createElement('div');
      char.className = 'character-name';
      char.style.cssText = `
        text-align: center;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0rem auto 0 auto;
        width: 2.5in;
        color: hsl(var(--primary));
      `;
      char.textContent = character;
      return char;
    });

    if (parenthetical) {
      this.appendBlock(() => {
        const par = document.createElement('div');
        par.className = 'parenthetical';
        par.style.cssText = `
          text-align: center;
          font-style: italic;
          margin: 0 auto;
          width: 2.0in;
          color: hsl(var(--muted-foreground));
        `;
        par.textContent = parenthetical;
        return par;
      });
    }

    this.appendTextParagraph(dialogue, 'dialogue-text');
  }

  /** إضافة وصف حركي */
  appendAction(text: string) {
    this.appendTextParagraph(text, 'action');
  }

  /** إضافة البسملة */
  appendBasmala(text: string) {
    this.appendBlock(() => {
      const basmala = document.createElement('div');
      basmala.className = 'basmala';
      basmala.style.cssText = `
        text-align: left;
        margin: 0 0 2rem 0;
        font-weight: bold;
        font-size: 18pt;
        color: hsl(var(--primary));
      `;
      basmala.textContent = text;
      return basmala;
    });
  }

  /** الحصول على عدد الصفحات */
  getPageCount(): number {
    return this.pages.length;
  }

  /** مسح جميع الصفحات */
  clear() {
    this.host.innerHTML = '';
    this.pages = [];
    this.pageNo = 0;
    this.addPage(true);
  }

  /** الحصول على HTML النهائي */
  getHTML(): string {
    return this.host.innerHTML;
  }

  /** إنشاء صفحات من نص السيناريو */
  static createPaginatedHTML(content: string): string {
    if (typeof document === 'undefined') {
      return `<div class="pages-host"><div class="page"><div class="page-content">${content}</div></div></div>`;
    }

    const host = document.createElement('div');
    host.className = 'screenplay-pages-container';
    host.style.cssText = `
      background-color: #f5f5f5;
      padding: 20px;
      min-height: 100vh;
    `;

    document.body.appendChild(host);

    try {
      const engine = new AdvancedPaginationEngine(host);
      
      // تحليل المحتوى وإضافته للصفحات
      const lines = content.split('\n');
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (!line) {
          continue;
        }
        
        // البسملة
        if (/^\s*بسم\s+الله\s+الرحمن\s+الرحيم\s*$/.test(line)) {
          engine.appendBasmala(line);
          continue;
        }
        
        // ترويسة المشهد
        if (/^(مشهد|م\.)\s*(\d+)/i.test(line)) {
          const match = line.match(/^(مشهد|م\.)\s*(\d+)\s*[-–—]?\s*(.*)/i);
          if (match) {
            const sceneNum = `${match[1]} ${match[2]}`;
            const timeLocation = match[3] || '';
            
            // البحث عن المكان في السطر التالي
            let place = '';
            if (i + 1 < lines.length && lines[i + 1].trim()) {
              place = lines[i + 1].trim();
              i++; // تخطي السطر التالي
            }
            
            engine.appendSceneHeader(sceneNum, timeLocation, place);
          }
          continue;
        }
        
        // الانتقالات
        if (/^(?:قطع|إلى|ذوبان|مزج|قطع إلى|خارج المشهد)/.test(line)) {
          engine.appendTransition(line);
          continue;
        }
        
        // أسماء الشخصيات والحوار
        if (/^[\u0600-\u06FF][^\n]*:/.test(line)) {
          const characterName = line.replace(/:.*$/, '').trim();
          const dialogueText = line.replace(/^[^:]*:\s*/, '').trim();
          
          if (dialogueText) {
            engine.appendDialogue(characterName, dialogueText);
          } else {
            // البحث عن الحوار في الأسطر التالية
            let dialogue = '';
            let j = i + 1;
            while (j < lines.length && lines[j].trim()) {
              const nextLine = lines[j].trim();
              if (/^(مشهد|م\.)\s*(\d+)/i.test(nextLine) || 
                  /^[\u0600-\u06FF][^\n]*:/.test(nextLine) ||
                  /^(?:قطع|إلى|ذوبان)/.test(nextLine)) {
                break;
              }
              dialogue += (dialogue ? ' ' : '') + nextLine;
              j++;
            }
            
            if (dialogue) {
              engine.appendDialogue(characterName, dialogue);
              i = j - 1;
            }
          }
          continue;
        }
        
        // النصوص الحركية (افتراضي)
        engine.appendAction(line);
      }
      
      return `<div class="screenplay-pages-container">${host.innerHTML}</div>`;
    } finally {
      document.body.removeChild(host);
    }
  }
}

export default AdvancedPaginationEngine;