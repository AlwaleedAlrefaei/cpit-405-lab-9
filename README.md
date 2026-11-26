# CPIT-405 Lab 9 — Recipe Finder

React + Vite application using the Spoonacular API. 

## Run
1. Install dependencies: `npm install`
2. Start: `npm run dev`
3. Sign up at https://spoonacular.com/food-api and obtain an API key.
4. Paste the key into the API settings field in the running app. It is stored in sessionStorage, not in source code.
5. Search for pasta, select a recipe, and inspect its ingredients, image and instructions.

## CodeSandbox
Create a public React JavaScript Devbox. Upload the contents of this directory to its root, replacing template files. Run the commands above and open the forwarded preview. Share the public project link. Each viewer must enter their own Spoonacular key; do not publish your key. For production a server-side proxy is preferable.

## Lab objectives
- useState for form input, results, loading and errors
- fetch on form submission to /recipes/complexSearch
- useEffect with fetch on recipe detail load to /recipes/{id}/information
- React Router navigation between home and details (HashRouter)

## Test checklist
Search for pasta; open a result; confirm ingredients, instructions and image; navigate home; test invalid key and a query with no results. Live API requests require a valid key and available quota.
