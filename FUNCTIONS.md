# Project Functions Reference

This document summarizes the functions and main exported values across the project's JS modules. It is intended as a concise reference for developers working in this codebase.

## `src/js/config.js`
- **`API_URL`**: string — base API endpoint for recipes.
- **`TIMEOUT_SEC`**: number — request timeout seconds used by helpers.
- **`RES_PER_PAGE`**: number — default number of search results per page.
- **`API_KEY`**: string — API key for authenticated requests.
- **`MODAL_CLOSE_SEC`**: number — seconds until upload modal auto-closes after success.

## `src/js/helpers.js`
- **`timeout(s)`** (internal): returns a Promise that rejects after `s` seconds. Used to race network requests against a timeout.

- **`A JAX(url, uploadData = undefined)`**: async → Promise
  - Purpose: Unified helper to perform `GET` or `POST` requests and apply a timeout.
  - Parameters:
    - `url` (string): request URL.
    - `uploadData` (optional object): when provided, does a `POST` with JSON body; otherwise does `GET`.
  - Returns: parsed JSON response data. Throws an Error when response is not ok or when the request times out.

## `src/js/model.js`
- **`state`** (exported object): main application state with keys:
  - `recipe`: current recipe object
  - `search`: { query, results, resultPerPage, page }
  - `bookmarks`: array of bookmarked recipes

- **`createRecipeObject(data)`** (internal): normalizes API recipe payload to the app's recipe shape. Maps snake_case API fields to camelCase and preserves `key` when present.

- **`loadRecipe(id)`**: async → Promise
  - Purpose: Fetch a single recipe by `id` from API, normalize it, and store it in `state.recipe`.
  - Side effects: sets `state.recipe.bookmarked` depending on existing `state.bookmarks`.
  - Throws: rethrows network or API errors.

- **`loadSearchResults(query)`**: async → Promise
  - Purpose: Fetch search results for `query`, map them to lightweight result objects, store in `state.search.results` and reset `state.search.page` to 1.

- **`getSearchResultsPage(page = state.search.page)`**: returns a slice of `state.search.results` for the requested page. Updates `state.search.page`.

- **`updateServings(newServings)`**: updates ingredient quantities in `state.recipe.ingredients` proportionally to `newServings`, and sets `state.recipe.servings`.

- **`persistBookmarks()`** (internal): writes `state.bookmarks` to `localStorage`.

- **`addBookmark(recipe)`**: adds `recipe` to `state.bookmarks`, marks current `state.recipe.bookmarked = true` (if IDs match), and persists bookmarks.

- **`deleteBookmarks(id)`**: removes bookmark with `id` from `state.bookmarks`, updates `state.recipe.bookmarked` if applicable, and persists bookmarks.

- **`init()`** (internal, called on load): reads bookmarks from `localStorage` and populates `state.bookmarks`.

- **`clearBookmarks()`** (internal helper): clears bookmarks from `localStorage` (not used in normal flow).

- **`uploadRecipe(newRecipe)`**: async → Promise
  - Purpose: Accepts a `newRecipe` object (from the upload form), parses ingredient fields, constructs the API payload, sends it to the API, then stores and bookmarks the returned recipe.
  - Validation: ingredient entries are expected as comma-separated strings with three parts: `quantity,unit,description`. Throws an Error when the format is invalid or the request fails.

## `src/js/controller.js`
Controller functions wire user interactions and UI updates.

- **`controlRecipes()`**: async handler for loading and rendering a single recipe based on `window.location.hash`.
  - Flow: show spinner → call `model.loadRecipe(id)` → `recipeView.render(...)` → `bookmarksView.update(...)`. Handles errors by calling `recipeView.renderError()`.

- **`controlSearchResults()`**: async handler for search submissions.
  - Flow: show spinner → read query from `searchView.getQuery()` → call `model.loadSearchResults(query)` → `resultsView.render(...)` → `paginationView.render(...)`.

- **`controlPagination(goToPage)`**: render search result page `goToPage` and update pagination controls.

- **`controlServings(newServings)`**: update servings via `model.updateServings()` and update the recipe UI via `recipeView.update()`.

- **`controlAddBookmark()`**: toggles bookmarking for the current recipe, updates the recipe and bookmarks views.

- **`controlBookmarks()`**: renders bookmarks view from state.

- **`controlAddRecipe(newRecipe)`**: async handler for uploading a new recipe from the add-recipe form.
  - Flow: show spinner → `model.uploadRecipe(newRecipe)` → render recipe and bookmarks → update URL → show success message → close modal after `MODAL_CLOSE_SEC`.

- **`init()`**: registers view event handlers (publisher-subscriber pattern) and starts the app.

## `src/js/views/View.js` (base view)
Methods provided to all views that extend this base class:

- **`render(data, render = true)`**: main renderer. Stores `_data`, generates HTML via `_generateHTML()`, and inserts it into `_parentElement`. If `render` is false, returns the generated HTML string.

- **`update(data)`**: performs a DOM-diff-like update: creates new DOM from generated HTML and updates only changed text and attributes in the existing DOM to avoid full re-render.

- **`_clear()`**: clears `_parentElement`'s innerHTML.

- **`renderSpinner()`**: renders a loading spinner into `_parentElement`.

- **`renderError(message = _errorMessage)`**: renders a standardized error message.

- **`renderMessage(message = _successMessage)`**: renders a standardized success message.

## `src/js/views/recipeView.js`
- **`addHandlerRender(handler)`**: attaches `handler` to `hashchange` and `load` window events (used to trigger recipe loading).

- **`addHandlerUpdateServings(handler)`**: listens for clicks on the servings buttons and calls `handler(newServings)` with the updated value.

- **`addHandlerAddBookmark(handler)`**: listens for bookmark button clicks and invokes `handler()`.

- **`_generateHTML()`**: template generator for the recipe UI. Uses `this._data` to inject recipe fields into the markup.

## `src/js/views/resultsView.js` & `src/js/views/previewView.js`
- **ResultsView._generateHTML()**: maps the search result data to preview markup using `previewView.render(result, false)`.

- **PreviewView._generateHTML()**: template for a single search result preview; highlights the currently selected recipe.

## `src/js/views/paginationView.js`
- **`addHandlerClick(handler)`**: listens for clicks on pagination buttons and calls `handler(goToPage)` with the target page.

- **`_generateButton(direction)`**: helper that returns next/prev button markup with the `data-goto` attribute.

- **`_generateHTML()`**: builds pagination controls depending on `this._data.page` and total number of pages.

## `src/js/views/bookmarksView.js`
- **`addHandlerRender(handler)`**: registers `handler` for window `load` event to render bookmarks on start.

- **`_generateHTML()`**: renders a list of bookmarked recipes using `previewView`.

## `src/js/views/searchView.js`
- **`getQuery()`**: returns the text entered in the search input and clears the field.

- **`_clearInput()`**: clears the search input field.

- **`addHandleSearch(handler)`**: attaches `handler` to the search form `submit` event and prevents default submission.

## `src/js/views/addRecipeView.js`
- **`constructor()`**: sets up UI handlers to open/close the add-recipe modal.

- **`toggleWindow()`**: toggles visibility of upload modal and overlay.

- **`_addHandlersShowWindow()`** / **`_addHandlerCloseWindow()`**: internal helpers to attach click and keyboard handlers for showing/closing the modal.

- **`addHandlerUpload(handler)`**: listens for the upload button click, collects form data via `FormData`, converts it to an object, and calls `handler(data)`.
