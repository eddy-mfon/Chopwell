# Chopwell Data Sources & Estimation Methodology

Chopwell is built to be transparent about where nutritional values come from and what is estimated. Every food item in the database carries one of four confidence statuses:

- **Source-based**: Values derived from published food composition tables or standard packaged product labels.
- **Estimated**: Values calculated from typical Nigerian household recipes, ingredient proportions, and moisture/oil yield assumptions.
- **User-provided**: Custom dishes entered directly by the user.
- **Professionally verified**: Reserved exclusively for items formally audited by a registered Nigerian dietitian (currently none in the MVP).

## Primary References

1. **FAO/INFOODS West African Food Composition Table (2012 / 2019 Update)**
   - Used for boiled staples (white rice, ofada rice, yam, plantain, boiled beans), swallows (eba, amala, fufu, pounded yam), steamed cowpea dishes (moi moi), fried bean cake (akara), boiled/grilled fish, groundnuts, garden eggs, and fermented beverages (kunu, pap/ogi).
2. **USDA FoodData Central**
   - Used as secondary reference for single whole ingredients such as eggs, chicken cuts, beef, bananas, sweet oranges, watermelon, pineapple, yoghurt, honey, sugar, and vegetable oils.
3. **Standard Packaged Nigerian Food Labels**
   - Used for instant noodles (regular/super/hungryman cooked weights), non-alcoholic malt drinks, and evaporated milk tins/sachets.

## Estimation Rules

- **Composite Dishes & Soups (Jollof, Fried Rice, Egusi, Efo Riro, Ogbono, Afang, Ofe Onugbu)**: Calculated per 100g from representative ingredient ratios and typical water/oil retention.
- **Cooking Method Modifiers**: Selecting `Light oil`, `Normal oil`, or `Heavy oil` scales fat content deterministically (e.g., `0.72x` for light oil, `1.35x` for heavy oil) and adjusts total kcal by `9 kcal / g` of fat difference.
- **Portion-to-Gram Mapping**: Household portions (`derica`, `wrap`, `serving spoon`, `plate`, `sachet`, `bottle`, `piece`) use food-specific gram weights rather than a universal plate weight.
- **Missing Nutrients**: When dietary fibre or other values are not reliably available, fields remain optional rather than fabricated.
