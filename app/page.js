"use client";
import { useState } from "react";

export default function Home() {
  const [ingredients, setIngredients] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  const findRecipes = async () => {
    setLoading(true);
    setDetail(null);
    const res = await fetch("/api/generate-recipes", {
      method: "POST",
      body: JSON.stringify({ ingredients }),
    });
    const data = await res.json();
    setRecipes(data.recipes);
    setLoading(false);
  };

  const viewDetail = async (recipe) => {
    setLoading(true);
    const res = await fetch("/api/recipe-detail", {
      method: "POST",
      body: JSON.stringify({ recipeName: recipe.name, ingredients }),
    });
    const data = await res.json();
    setDetail({ ...recipe, ...data });
    setLoading(false);
  };

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">AI Recipe Generator</h1>

      {!detail && (
        <>
          <textarea
            className="w-full border rounded p-2"
            rows={3}
            placeholder="e.g. chicken breast, rice, broccoli, garlic, soy sauce"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
          />
          <button
            className="bg-black text-white px-4 py-2 rounded mt-2 disabled:opacity-50"
            onClick={findRecipes}
            disabled={loading || !ingredients}
          >
            {loading ? "Thinking..." : "Find Recipes"}
          </button>
        </>
      )}

      {!detail && recipes.map((r, i) => (
        <div key={i} className="border rounded p-4 mt-4 cursor-pointer hover:bg-gray-50" onClick={() => viewDetail(r)}>
          <h3 className="font-semibold">{r.name}</h3>
          <p className="text-sm text-gray-600">{r.description}</p>
          <p className="text-xs text-gray-500 mt-1">Might need: {r.extra_ingredients_needed?.join(", ")}</p>
        </div>
      ))}

      {detail && (
        <div>
          <button className="text-sm underline mb-4" onClick={() => setDetail(null)}>← back</button>
          <h2 className="text-xl font-bold">{detail.name}</h2>
          <p className="text-sm text-gray-600 mb-4">{detail.estimated_time_minutes} min</p>
          <ol className="list-decimal pl-5 space-y-1">
            {detail.steps?.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
            Calories: {detail.nutrition_estimate?.calories} | Protein: {detail.nutrition_estimate?.protein_g}g |
            Carbs: {detail.nutrition_estimate?.carbs_g}g | Fat: {detail.nutrition_estimate?.fat_g}g
          </div>
          {detail.grocery_additions?.length > 0 && (
            <p className="mt-2 text-sm">Grocery list: {detail.grocery_additions.join(", ")}</p>
          )}
        </div>
      )}
    </main>
  );
}