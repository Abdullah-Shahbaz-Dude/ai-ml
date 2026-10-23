import mermaid from 'mermaid';

let isInitialized = false;

export function initMermaid(theme: 'default' | 'neutral' | 'dark' | 'forest' = 'default') {
  try {
    mermaid.initialize({
      startOnLoad: false,
      theme,
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      fontSize: 13,
      flowchart: {
        curve: 'basis',
        htmlLabels: true,
        useMaxWidth: true
      },
      sequence: {
        showSequenceNumbers: true,
        useMaxWidth: true
      },
      themeVariables: theme === 'dark' ? {
        primaryColor: '#312e81',
        primaryTextColor: '#f8fafc',
        primaryBorderColor: '#6366f1',
        lineColor: '#a5b4fc',
        secondaryColor: '#1e1b4b',
        tertiaryColor: '#0f172a'
      } : {
        primaryColor: '#e0e7ff',
        primaryTextColor: '#1e1b4b',
        primaryBorderColor: '#6366f1',
        lineColor: '#4f46e5',
        secondaryColor: '#f1f5f9',
        tertiaryColor: '#ffffff'
      }
    });
    isInitialized = true;
  } catch (err) {
    console.error('Error initializing mermaid', err);
  }
}

/**
 * Safely renders a Mermaid diagram code into a responsive SVG string.
 */
export async function renderMermaidSvg(
  code: string, 
  theme: 'default' | 'neutral' | 'dark' | 'forest' = 'default'
): Promise<{ svg: string; error?: string }> {
  initMermaid(theme);

  const cleanCode = code.trim();
  if (!cleanCode) {
    return { svg: '' };
  }

  // Generate unique container ID
  const id = `mermaid_svg_${Math.random().toString(36).substring(2, 9)}`;

  try {
    const { svg } = await mermaid.render(id, cleanCode);
    
    // Normalize and make SVG responsive
    let processedSvg = svg;
    if (processedSvg) {
      // Clean restrictive max-width and background-color inline styles that constrain display on wide viewports or break dark theme
      processedSvg = processedSvg.replace(/style="([^"]*)"/gi, (match, styleContent) => {
        const cleaned = styleContent
          .replace(/max-width\s*:\s*[^;"]*;?/gi, '')
          .replace(/background-color\s*:\s*[^;"]*;?/gi, '')
          .trim();
        return cleaned ? `style="${cleaned}"` : '';
      });

      // Ensure viewBox, preserveAspectRatio and responsive class
      processedSvg = processedSvg.replace(/<svg\s+([^>]+)>/i, (_match, attrs) => {
        let newAttrs = attrs;

        // If viewBox is missing, calculate it from width and height attributes if possible
        if (!/viewBox=/i.test(newAttrs)) {
          const widthMatch = newAttrs.match(/width="([0-9.]+)(px)?"/i);
          const heightMatch = newAttrs.match(/height="([0-9.]+)(px)?"/i);
          if (widthMatch && heightMatch) {
            const w = parseFloat(widthMatch[1]);
            const h = parseFloat(heightMatch[1]);
            if (w > 0 && h > 0) {
              newAttrs += ` viewBox="0 0 ${w} ${h}"`;
            }
          }
        }
        
        // Ensure preserveAspectRatio
        if (!newAttrs.includes('preserveAspectRatio')) {
          newAttrs += ' preserveAspectRatio="xMidYMid meet"';
        }
        
        // Ensure responsive class
        if (!newAttrs.includes('class=')) {
          newAttrs += ' class="mermaid-diagram-svg"';
        } else if (!newAttrs.includes('mermaid-diagram-svg')) {
          newAttrs = newAttrs.replace(/class="([^"]*)"/, 'class="$1 mermaid-diagram-svg"');
        }

        // Normalize width and height so it scales smoothly to container
        newAttrs = newAttrs.replace(/width="[^"]*"/i, 'width="100%"');
        if (!/width=/i.test(newAttrs)) {
          newAttrs += ' width="100%"';
        }

        // Set height to 100% or auto so aspect ratio is preserved
        newAttrs = newAttrs.replace(/height="[^"]*"/i, 'height="100%"');
        if (!/height=/i.test(newAttrs)) {
          newAttrs += ' height="100%"';
        }

        return `<svg ${newAttrs}>`;
      });
    }

    return { svg: processedSvg };
  } catch (error: any) {
    // Remove any leftover temporary error DOM elements created by mermaid
    const el = document.getElementById(id);
    if (el) el.remove();
    const dEl = document.getElementById(`d${id}`);
    if (dEl) dEl.remove();

    return {
      svg: '',
      error: error?.message || 'Syntax error in Mermaid diagram code. Please check brackets, arrows, and node names.'
    };
  }
}

