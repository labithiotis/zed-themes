import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import type { StyleTokens } from '~/providers/tokens';
import { cssVarStyleToken } from '~/utils/cssVarTokens';
import { GIT_CREATED, GIT_DELETED, GIT_MODIFIED } from './GutterMarkers';

export function ScrollbarMakers({ lineCount }: { lineCount: number }) {
  const [scrollbarDiffHeight, setScrollbarDiffHeight] = useState('16px');

  useEffect(() => {
    const el = document.getElementById('editor-code-scroll');
    if (el) {
      const height = el.clientHeight / lineCount;
      setScrollbarDiffHeight(`${height}px`);
    }
  }, [lineCount]);

  return (
    <>
      <ScrollbarDiffs height={scrollbarDiffHeight} lineCount={lineCount} />
      <ScrollbarInfo height={scrollbarDiffHeight} lineCount={lineCount} />
    </>
  );
}

function ScrollbarDiffs({ height, lineCount }: { height: string; lineCount: number }) {
  return (
    <div className="absolute top-0 right-0 bottom-0 z-2">
      {new Array(lineCount).fill(1).map((_, line) => (
        <ScrollbarDiffLine key={`scrollbar-diffs-${line.toString()}`} height={height} line={line} />
      ))}
    </div>
  );
}

function ScrollbarDiffLine({ height, line }: { height: string; line: number }) {
  let token: `style.${StyleTokens}` | undefined;
  let backgroundColor: CSSProperties['backgroundColor'];
  if (GIT_CREATED.includes(line)) {
    backgroundColor = cssVarStyleToken('created');
    token = 'style.created';
  } else if (GIT_MODIFIED.includes(line)) {
    backgroundColor = cssVarStyleToken('modified');
    token = 'style.modified';
  } else if (GIT_DELETED.includes(line)) {
    backgroundColor = cssVarStyleToken('deleted');
    token = 'style.deleted';
  }

  return (
    <div className="block w-2.5" data-token={token} style={{ height, backgroundColor }}>
      &nbsp;
    </div>
  );
}

const INFO_ERROR = [0, 4, 18];
const INFO_INFO = [2, 15];

function ScrollbarInfo({ height, lineCount }: { height: string; lineCount: number }) {
  return (
    <div className="absolute top-0 right-0 bottom-0 z-2">
      {new Array(lineCount).fill(1).map((_, line) => (
        <ScrollbarInfoLine key={`scrollbar-info-${line.toString()}`} height={height} line={line} />
      ))}
    </div>
  );
}

function ScrollbarInfoLine({ height, line }: { height: string; line: number }) {
  let token: `style.${StyleTokens}` | undefined;
  let backgroundColor: CSSProperties['backgroundColor'];
  if (INFO_ERROR.includes(line)) {
    backgroundColor = cssVarStyleToken('error');
    token = 'style.error';
  } else if (INFO_INFO.includes(line)) {
    backgroundColor = cssVarStyleToken('info');
    token = 'style.info';
  }

  return (
    <div className="flex w-2.5 items-center" style={{ height }}>
      <div className="h-px" data-token={token} style={{ backgroundColor }}>
        &nbsp;
      </div>
    </div>
  );
}
