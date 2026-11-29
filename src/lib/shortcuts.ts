// Keyboard shortcuts: ONE list used by the /shortcuts/ page and by the "?" window in the game.
// Keys: SPACE and ENTER are translated, "Shift+←" means two keys together. Real handler: end of src/lib/game/game.ts ("Keyboard (PC)").
// Change a key in the game = change it here and in the language files (sc.rows).
export const shortcutGroups: { rows: { id: string; keys: string[] }[] }[] = [
  { rows: [{ id: 'aim', keys: ['←', '→'] }, { id: 'aimBig', keys: ['Shift+←', 'Shift+→'] }, { id: 'aimUp', keys: ['↑'] }, { id: 'shoot', keys: ['SPACE', 'ENTER'] }] },
  { rows: [{ id: 'swap', keys: ['S'] }, { id: 'power', keys: ['1', '2', '3'] }] },
  { rows: [{ id: 'pause', keys: ['P'] }, { id: 'full', keys: ['F'] }, { id: 'cust', keys: ['C', 'M'] }, { id: 'daily', keys: ['D'] }] },
  { rows: [{ id: 'help', keys: ['?', 'K'] }, { id: 'esc', keys: ['Esc'] }] },
];
