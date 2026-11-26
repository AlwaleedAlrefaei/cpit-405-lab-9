import React, {useState, useEffect} from 'react';
import {Routes, Route, Link, useParams} from 'react-router-dom';
const BASE = 'https://api.spoonacular.com/recipes';
async function request(path, key, params = {}, signal) {
  const query = new URLSearchParams({...params, apiKey:key});
  const response = await fetch(`${BASE}/${path}?${query}`, {signal});
  if (!response.ok) throw new Error(response.status === 402 ? 'API quota exceeded. Try again later.' : response.status === 401 || response.status === 403 ? 'Check your Spoonacular API key.' : `Request failed (${response.status}).`);
  return response.json();
}
function Home({apiKey}) {
  const [query,setQuery] = useState('');
  const [recipes,setRecipes] = useState([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [searched,setSearched] = useState(false);
  async function search(event) {
    event.preventDefault();
    if (!apiKey.trim()) {setError('Enter your Spoonacular API key above.'); return;}
    if (!query.trim()) return;
    setLoading(true); setError(''); setRecipes([]); setSearched(false);
    try {const data = await request('complexSearch',apiKey.trim(),{query:query.trim(),number:'12'}); setRecipes(data.results ?? []); setSearched(true);}
    catch(e) {setError(e.message);}
    finally {setLoading(false);}
  }
  return <><section className="hero"><p className="eyebrow">FIND YOUR NEXT FAVORITE MEAL</p><h1>Recipe Finder</h1><p>Discover delicious recipes, ingredients and cooking instructions.</p><form onSubmit={search}><input aria-label="Search recipes" placeholder="Search for pasta, chicken, pizza..." value={query} onChange={e=>setQuery(e.target.value)} required/><button disabled={loading}>{loading?'Searching...':'Search'}</button></form></section><section aria-live="polite">{error && <p className="error">{error}</p>}{searched && <h2>{recipes.length ? 'Search results' : 'No recipes found. Try another search.'}</h2>}<div className="grid">{recipes.map(recipe=><Link className="recipe" key={recipe.id} to={`/recipe/${recipe.id}`}><img src={recipe.image} alt={recipe.title}/><div><h3>{recipe.title}</h3><span>View recipe →</span></div></Link>)}</div></section></>;
}
function Recipe({apiKey}) {
  const {id} = useParams();
  const [recipe,setRecipe] = useState(null);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  useEffect(()=>{
    const controller = new AbortController();
    setRecipe(null); setError(''); setLoading(true);
    if (!apiKey.trim()) {setError('Enter your API key above.'); setLoading(false); return ()=>controller.abort();}
    request(`${id}/information`,apiKey.trim(),{},controller.signal).then(setRecipe).catch(e=>{if(e.name!=='AbortError')setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[id,apiKey]);
  const steps=recipe?.analyzedInstructions?.flatMap(group=>group.steps || []) ?? [];
  // Extract plain text from API-provided HTML rather than injecting markup.
  const plainInstructions=recipe?.instructions ? new DOMParser().parseFromString(recipe.instructions,'text/html').body.textContent : '';
  return <><Link className="back" to="/">← Back to search</Link>{loading && <p>Loading recipe...</p>}{error && <p className="error">{error}</p>}{recipe && <article className="detail"><img className="cover" src={recipe.image} alt={recipe.title}/><h1>{recipe.title}</h1><p className="meta">{recipe.readyInMinutes} minutes · {recipe.servings} servings</p><h2>Ingredients</h2><ul>{recipe.extendedIngredients?.map((ingredient,i)=><li key={`${ingredient.id}-${i}`}>{ingredient.original}</li>)}</ul><h2>Instructions</h2>{steps.length ? <ol>{steps.map((step,i)=><li key={i}>{step.step}</li>)}</ol> : <p>{plainInstructions || 'Instructions are not available for this recipe.'}</p>}{/^https?:\/\//i.test(recipe.sourceUrl || '') && <a href={recipe.sourceUrl} target="_blank" rel="noreferrer">Original recipe ↗</a>}</article>}</>;
}
export default function App(){
  const [apiKey,setApiKey]=useState(()=>sessionStorage.getItem('recipe-api-key') || '');
  function updateKey(event){const value=event.target.value;setApiKey(value);sessionStorage.setItem('recipe-api-key',value);}
  return <><header><nav><Link className="brand" to="/">Recipe Finder</Link><Link to="/">Home</Link></nav></header><main><details className="settings" open={!apiKey}><summary>Spoonacular API settings</summary><label htmlFor="api-key">Your API key (stored only in this browser session)</label><input id="api-key" type="password" value={apiKey} onChange={updateKey} placeholder="Paste your API key" autoComplete="off"/><small>Get a key at <a href="https://spoonacular.com/food-api" target="_blank" rel="noreferrer">Spoonacular</a>. Never commit your key to a public project.</small></details><Routes><Route path="/" element={<Home apiKey={apiKey}/>}/><Route path="/recipe/:id" element={<Recipe apiKey={apiKey}/>}/><Route path="*" element={<p>Page not found. <Link to="/">Return home</Link></p>}/></Routes></main><footer>CPIT-405 · Lab 9 · Recipe Finder</footer></>;
}
