import { useEffect, useState } from 'react';

interface MobileNumpadProps {
  questionKey: string;
  onSubmit: (value: string) => void;
}

export function MobileNumpad({ questionKey, onSubmit }: MobileNumpadProps) {
  const [val, setVal] = useState('');

  useEffect(() => {
    setVal('');
  }, [questionKey]);

  const pressKey = (k: string) => {
    if (k === 'DEL') {
      setVal((v) => v.slice(0, -1));
      return;
    }
    if (k === 'OK') {
      if (val.trim()) {
        onSubmit(val.trim());
        setVal('');
      }
      return;
    }
    if (k === '-') {
      setVal((v) => (v.startsWith('-') ? v.slice(1) : v.length === 0 ? '-' : v));
      return;
    }
    setVal((v) => (v.length < 10 ? v + k : v));
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', 'DEL'];

  return (
    <div className="mt-3 rounded-2xl border border-[#3f2c6b] bg-[#100d1c] p-2.5 md:hidden">
      <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#2f224d] bg-[#181329] px-3 py-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#a78bfa]">Tu respuesta:</span>
        <span className="min-h-[24px] font-mono text-lg font-black text-[#f5d0fe]">
          {val || <span className="text-[#5b5275]">_</span>}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => pressKey(k)}
            className={`rounded-xl py-2.5 text-base font-extrabold transition active:scale-95 ${
              k === 'DEL'
                ? 'border border-rose-500/40 bg-rose-950/50 text-rose-200'
                : 'border border-[#38275e] bg-[#1d1633] text-[#f3e8ff] active:bg-[#6d28d9]'
            }`}
          >
            {k === 'DEL' ? '⌫' : k}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={!val.trim()}
        onClick={() => pressKey('OK')}
        className="mt-2 w-full rounded-xl bg-gradient-to-r from-[#9333ea] to-[#c026d3] py-2.5 text-sm font-black text-white shadow-md disabled:opacity-40"
      >
        ✓ Comprobar respuesta
      </button>
    </div>
  );
}
