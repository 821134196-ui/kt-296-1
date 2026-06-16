import { useEffect, useCallback, useRef } from 'react';

type KeyHandler = (event: KeyboardEvent) => void;

interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  handler: KeyHandler;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

interface UseKeyboardOptions {
  enabled?: boolean;
  target?: Window | HTMLElement | null;
}

interface UseKeyboardResult {
  registerShortcut: (shortcut: KeyboardShortcut) => () => void;
  unregisterAll: () => void;
}

export function useKeyboard({
  enabled = true,
  target = typeof window !== 'undefined' ? window : null
}: UseKeyboardOptions = {}): UseKeyboardResult {
  const shortcutsRef = useRef<Map<string, KeyboardShortcut>>(new Map());

  const getShortcutKey = (shortcut: KeyboardShortcut): string => {
    return `${shortcut.ctrl ? 'Ctrl+' : ''}${shortcut.shift ? 'Shift+' : ''}${shortcut.alt ? 'Alt+' : ''}${shortcut.meta ? 'Meta+' : ''}${shortcut.key.toLowerCase()}`;
  };

  const matchesShortcut = (event: KeyboardEvent, shortcut: KeyboardShortcut): boolean => {
    if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) return false;
    if (shortcut.ctrl && !event.ctrlKey) return false;
    if (shortcut.shift && !event.shiftKey) return false;
    if (shortcut.alt && !event.altKey) return false;
    if (shortcut.meta && !event.metaKey) return false;
    return true;
  };

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    const target = event.target as HTMLElement;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable) &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey
    ) {
      return;
    }

    shortcutsRef.current.forEach((shortcut) => {
      if (matchesShortcut(event, shortcut)) {
        if (shortcut.preventDefault) {
          event.preventDefault();
        }
        if (shortcut.stopPropagation) {
          event.stopPropagation();
        }
        shortcut.handler(event);
      }
    });
  }, [enabled]);

  useEffect(() => {
    if (!target || !enabled) return;

    target.addEventListener('keydown', handleKeyDown as EventListener);

    return () => {
      target.removeEventListener('keydown', handleKeyDown as EventListener);
    };
  }, [target, enabled, handleKeyDown]);

  const registerShortcut = useCallback((shortcut: KeyboardShortcut): (() => void) => {
    const key = getShortcutKey(shortcut);
    shortcutsRef.current.set(key, shortcut);

    return () => {
      shortcutsRef.current.delete(key);
    };
  }, []);

  const unregisterAll = useCallback(() => {
    shortcutsRef.current.clear();
  }, []);

  return {
    registerShortcut,
    unregisterAll
  };
}

export function useAnatomyKeyboardShortcuts(
  callbacks: {
    onResetView?: () => void;
    onToggleSolo?: () => void;
    onToggleAnnotations?: () => void;
    onToggleClipping?: () => void;
    onExplode?: () => void;
    onStartQuiz?: () => void;
    onScreenshot?: () => void;
    onShare?: () => void;
    onSystemToggle?: (index: number) => void;
    onPrevPreset?: () => void;
    onNextPreset?: () => void;
    onSearch?: () => void;
  },
  options?: UseKeyboardOptions
) {
  const { registerShortcut } = useKeyboard(options);

  useEffect(() => {
    const unregisterFns: (() => void)[] = [];

    if (callbacks.onResetView) {
      unregisterFns.push(
        registerShortcut({
          key: 'r',
          handler: callbacks.onResetView,
          preventDefault: true
        })
      );
    }

    if (callbacks.onToggleSolo) {
      unregisterFns.push(
        registerShortcut({
          key: 's',
          handler: callbacks.onToggleSolo,
          preventDefault: true
        })
      );
    }

    if (callbacks.onToggleAnnotations) {
      unregisterFns.push(
        registerShortcut({
          key: 'a',
          handler: callbacks.onToggleAnnotations,
          preventDefault: true
        })
      );
    }

    if (callbacks.onToggleClipping) {
      unregisterFns.push(
        registerShortcut({
          key: 'c',
          handler: callbacks.onToggleClipping,
          preventDefault: true
        })
      );
    }

    if (callbacks.onExplode) {
      unregisterFns.push(
        registerShortcut({
          key: 'e',
          handler: callbacks.onExplode,
          preventDefault: true
        })
      );
    }

    if (callbacks.onStartQuiz) {
      unregisterFns.push(
        registerShortcut({
          key: 'q',
          handler: callbacks.onStartQuiz,
          preventDefault: true
        })
      );
    }

    if (callbacks.onScreenshot) {
      unregisterFns.push(
        registerShortcut({
          key: 'p',
          ctrl: true,
          handler: callbacks.onScreenshot,
          preventDefault: true
        })
      );
    }

    if (callbacks.onShare) {
      unregisterFns.push(
        registerShortcut({
          key: 's',
          ctrl: true,
          handler: callbacks.onShare,
          preventDefault: true
        })
      );
    }

    if (callbacks.onSearch) {
      unregisterFns.push(
        registerShortcut({
          key: '/',
          handler: callbacks.onSearch,
          preventDefault: true
        })
      );
    }

    if (callbacks.onSystemToggle) {
      for (let i = 1; i <= 8; i++) {
        unregisterFns.push(
          registerShortcut({
            key: i.toString(),
            handler: () => callbacks.onSystemToggle!(i - 1),
            preventDefault: true
          })
        );
      }
    }

    if (callbacks.onPrevPreset) {
      unregisterFns.push(
        registerShortcut({
          key: 'ArrowLeft',
          handler: callbacks.onPrevPreset,
          preventDefault: true
        })
      );
    }

    if (callbacks.onNextPreset) {
      unregisterFns.push(
        registerShortcut({
          key: 'ArrowRight',
          handler: callbacks.onNextPreset,
          preventDefault: true
        })
      );
    }

    return () => {
      unregisterFns.forEach((fn) => fn());
    };
  }, [callbacks, registerShortcut]);
}
