// Recipe ideas for the meal planner. The numbers are rough estimates for one serving.
export type Slot = "breakfast" | "lunch" | "dinner" | "snack";

export const SLOTS: { id: Slot; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snack" },
];

export interface Recipe {
  id: string;
  name: string;
  slot: Slot;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  minutes: number;
  prep: boolean; // keeps well, good to make in a batch
  ingredients: string[];
  steps: string[];
}

export const RECIPES: Recipe[] = [
  { id: "overnight-oats", name: "Overnight oats with berries", slot: "breakfast", calories: 380, protein: 20, fats: 9, carbs: 56, minutes: 5, prep: true,
    ingredients: ["1/2 cup rolled oats", "1/2 cup Greek yogurt", "1/2 cup milk", "1 tbsp chia seeds", "1/2 cup berries"],
    steps: ["Stir oats, yogurt, milk and chia in a jar.", "Chill overnight.", "Top with berries in the morning."] },
  { id: "egg-scramble", name: "Veggie egg scramble and toast", slot: "breakfast", calories: 420, protein: 28, fats: 20, carbs: 32, minutes: 10, prep: false,
    ingredients: ["3 eggs", "handful of spinach", "1/2 bell pepper", "1 slice whole-grain toast", "olive oil"],
    steps: ["Saute the pepper and spinach 2 minutes.", "Add beaten eggs and stir until set.", "Serve with toast."] },
  { id: "protein-pancakes", name: "Banana protein pancakes", slot: "breakfast", calories: 450, protein: 32, fats: 12, carbs: 54, minutes: 15, prep: true,
    ingredients: ["1 banana", "2 eggs", "1/2 cup oats", "1 scoop protein powder", "cinnamon"],
    steps: ["Blend everything until smooth.", "Cook small pancakes 2 minutes a side.", "Freeze extras for busy mornings."] },
  { id: "chicken-rice-bowl", name: "Chicken rice bowl", slot: "lunch", calories: 640, protein: 48, fats: 14, carbs: 72, minutes: 25, prep: true,
    ingredients: ["5 oz chicken breast", "3/4 cup cooked rice", "broccoli", "teriyaki or soy sauce", "sesame seeds"],
    steps: ["Cook chicken in a pan until 165 F inside, then slice.", "Steam the broccoli.", "Pack over rice with sauce. Makes 4 boxes if you multiply it."] },
  { id: "turkey-wrap", name: "Turkey hummus wrap", slot: "lunch", calories: 480, protein: 34, fats: 16, carbs: 46, minutes: 8, prep: false,
    ingredients: ["whole-wheat tortilla", "4 oz sliced turkey", "2 tbsp hummus", "lettuce, tomato, cucumber"],
    steps: ["Spread hummus on the tortilla.", "Layer turkey and veggies.", "Roll tight and cut in half."] },
  { id: "tuna-salad", name: "Tuna and white bean salad", slot: "lunch", calories: 430, protein: 38, fats: 14, carbs: 36, minutes: 10, prep: true,
    ingredients: ["1 can tuna", "1/2 can white beans", "cherry tomatoes", "red onion", "olive oil and lemon"],
    steps: ["Mix everything in a bowl.", "Season with salt, pepper and lemon.", "Keeps 3 days in the fridge."] },
  { id: "salmon-sheet", name: "Sheet-pan salmon and potatoes", slot: "dinner", calories: 620, protein: 42, fats: 26, carbs: 50, minutes: 30, prep: false,
    ingredients: ["6 oz salmon fillet", "1 cup baby potatoes", "asparagus", "olive oil, garlic, lemon"],
    steps: ["Heat the oven to 425 F.", "Roast the potatoes 15 minutes.", "Add salmon and asparagus and roast 12 more minutes."] },
  { id: "turkey-chili", name: "Turkey bean chili", slot: "dinner", calories: 520, protein: 44, fats: 12, carbs: 56, minutes: 40, prep: true,
    ingredients: ["1 lb ground turkey", "1 can beans", "1 can diced tomatoes", "onion", "chili powder and cumin"],
    steps: ["Brown the turkey and onion.", "Add the rest and simmer 25 minutes.", "Portion into 4 containers. Freezes well."] },
  { id: "stir-fry", name: "Beef and veggie stir-fry", slot: "dinner", calories: 560, protein: 40, fats: 18, carbs: 54, minutes: 20, prep: false,
    ingredients: ["5 oz lean beef strips", "mixed stir-fry veggies", "3/4 cup cooked rice", "soy sauce, ginger, garlic"],
    steps: ["Sear the beef 2 minutes and set aside.", "Stir-fry veggies with ginger and garlic.", "Return the beef, add soy sauce, serve on rice."] },
  { id: "pasta-chicken", name: "Chicken pesto pasta", slot: "dinner", calories: 680, protein: 46, fats: 22, carbs: 70, minutes: 20, prep: true,
    ingredients: ["2 oz dry whole-wheat pasta", "5 oz chicken breast", "1 tbsp pesto", "cherry tomatoes", "spinach"],
    steps: ["Boil the pasta.", "Cook and slice the chicken.", "Toss everything with pesto."] },
  { id: "yogurt-cup", name: "Greek yogurt and honey", slot: "snack", calories: 190, protein: 20, fats: 3, carbs: 24, minutes: 2, prep: false,
    ingredients: ["3/4 cup Greek yogurt", "1 tsp honey", "handful of berries"], steps: ["Stir together and enjoy."] },
  { id: "protein-balls", name: "Peanut butter protein bites", slot: "snack", calories: 210, protein: 12, fats: 11, carbs: 18, minutes: 10, prep: true,
    ingredients: ["1/2 cup oats", "1/4 cup peanut butter", "1 scoop protein powder", "2 tbsp honey"],
    steps: ["Mix in a bowl, roll into 6 balls.", "Chill. Each serving is 2 balls."] },
  { id: "apple-pb", name: "Apple with peanut butter", slot: "snack", calories: 230, protein: 6, fats: 12, carbs: 30, minutes: 2, prep: false,
    ingredients: ["1 apple", "1 tbsp peanut butter"], steps: ["Slice the apple and dip."] },
];

export const recipeById = (id: string): Recipe | undefined => RECIPES.find((r) => r.id === id);
