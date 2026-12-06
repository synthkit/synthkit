/* The three sets of components, as the sidebar lists them and as each part page names itself. A part not named here
   is a control. */
/** Parts you only read: they show a value or a state and take no input. */
export const READOUTS = ["display", "gauge", "lamp", "meter", "slide-rule"]
/** What an instrument sits on and is made of. */
export const BUILDING = ["blank", "case", "grille", "jack", "print", "screw", "stage"]
export const SETS = ["Controls", "Readouts", "Building pieces"] as const
export const setOf = (id: string): (typeof SETS)[number] => (READOUTS.includes(id) ? "Readouts" : BUILDING.includes(id) ? "Building pieces" : "Controls")
