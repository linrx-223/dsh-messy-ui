/**
 * Action dropdown in the Astryx style shown by UI Moments: a small trigger
 * opens a card of action rows, each with a leading icon, a title and an
 * optional one-line description. Rows are rendered through the host Menu, so
 * placement, outside-dismiss, Escape and the menu material stay host-owned.
 */
import { type ReactNode } from 'react';
/** One row in an action menu. */
export interface DshActionItem {
    id: string;
    label: string;
    /** Secondary line explaining what the action does. */
    description?: string;
    icon?: ReactNode;
    /** Error-colored row (destructive actions). */
    danger?: boolean;
    disabled?: boolean;
}
/** Props for one action menu. */
export interface DshActionMenuProps {
    /** Accessible name for the trigger. */
    label: string;
    items: readonly DshActionItem[];
    onSelect: (id: string) => void;
    align?: 'start' | 'end';
    disabled?: boolean;
    /** Optional visible trigger text; the default trigger is icon-only. */
    text?: string;
    className?: string;
}
/**
 * Render an action trigger + its host menu.
 * @param props - rows, selection callback and trigger styling.
 * @returns the trigger wired to the menu card.
 */
export declare function DshActionMenu({ label, items, onSelect, align, disabled, text, className, }: DshActionMenuProps): import("react").JSX.Element;
//# sourceMappingURL=ActionMenu.d.ts.map