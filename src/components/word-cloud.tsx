'use client';

import * as React from 'react';

type WordCloudProps = {
  keywords: { text: string; value: number }[];
};

export function WordCloud({ keywords }: WordCloudProps) {
  const [min, max] = React.useMemo(() => {
    if (keywords.length === 0) return [1, 1];
    const counts = keywords.map(k => k.value);
    return [Math.min(...counts), Math.max(...counts)];
  }, [keywords]);

  const getStyle = React.useCallback((value: number): React.CSSProperties => {
    if (max === min) {
      return { fontSize: '1rem', opacity: 0.8, fontWeight: 500 };
    }
    const size = 0.8 + ((value - min) / (max - min)) * 1.2;
    const opacity = 0.6 + ((value - min) / (max - min)) * 0.4;
    const weight = value > (min + max) / 2 ? 600 : 400;

    return { 
      fontSize: `${size}rem`,
      opacity: opacity,
      fontWeight: weight
    };
  }, [min, max]);

  if (keywords.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[250px] text-muted-foreground">
        <p>No keywords to display.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end justify-center gap-x-4 gap-y-2" style={{ minHeight: 250 }}>
      {keywords.map(({ text, value }) => (
        <span
          key={text}
          style={getStyle(value)}
          className="p-1 rounded-md transition-colors duration-300 hover:text-primary cursor-default"
        >
          {text}
        </span>
      ))}
    </div>
  );
}
