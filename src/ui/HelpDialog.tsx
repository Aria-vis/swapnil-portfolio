import { Dialog } from './Dialog';
import styles from './HelpDialog.module.css';

export interface HelpDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

const SHORTCUTS: ReadonlyArray<{ keys: string; action: string }> = [
  { keys: '1 – 6', action: 'Jump directly to the six main sections' },
  { keys: 'H', action: 'Return Home (The Realm of Ariavis)' },
  { keys: 'M', action: 'Open Projects (The Map of Ariaros)' },
  { keys: 'Ctrl / Cmd + K', action: 'Open Council Search across portfolio' },
  { keys: 'Tab / Enter', action: 'Cycle and open landmarks on the Map' },
  { keys: 'Esc', action: 'Close top overlay or return to overview' },
  { keys: '?', action: 'Toggle this shortcuts guide' },
];

export function HelpDialog({ isOpen, onClose }: HelpDialogProps) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Navigation & Shortcuts"
      subtitle="Move across Ariaros in Classic View or World View"
    >
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Shortcut</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {SHORTCUTS.map((row) => (
            <tr key={row.keys}>
              <td>
                <kbd className={styles.kbd}>{row.keys}</kbd>
              </td>
              <td>{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>
        Tip: Every item in the 3D World View is equally available in the fast,
        keyboard-friendly Classic View via the View button in the Wayfinder.
      </p>
    </Dialog>
  );
}
