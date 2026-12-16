import { createContext, useContext } from "react";

/** The categories of the previewed data, in the order their colors are assigned. */
export const PaletteCategoriesContext = createContext<string[]>([]);

export const usePaletteCategories = () => useContext(PaletteCategoriesContext);
