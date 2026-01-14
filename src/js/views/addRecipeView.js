import View from './View.js';

class AddRecipeView extends View {
  _parentElement = document.querySelector('.upload');
  _window = document.querySelector('.add-recipe-window');
  _overlay = document.querySelector('.overlay');
  _btnOpen = document.querySelector('.nav__btn--add-recipe');
  _btnClose = document.querySelector('.btn--close-modal');
  _successMessage = 'Recipe was successfully uploaded :)';
  _errorMessage = 'Something went wrong while uploading the recipe. Please try again!';
  _defaultMarkup; // store original form markup

  constructor() {
    super();
    this._defaultMarkup = this._parentElement.innerHTML; // save form HTML
    this._addHandlersShowWindow();
    this._addHandlerCloseWindow();
  }

  toggleWindow() {
    this._overlay.classList.toggle('hidden');
    this._window.classList.toggle('hidden');

    // hide/remove any success/error messages when the modal is closed
    if (this._window.classList.contains('hidden')) {
      const messageElement = this._parentElement.querySelector('.message');
      const errorElement = this._parentElement.querySelector('.error');
      if (messageElement) messageElement.remove();
      if (errorElement) errorElement.remove();

      // restore form if renderMessage cleared the form markup
      if (!this._parentElement.querySelector('[name]')) {
        this._parentElement.innerHTML = this._defaultMarkup;
      }
    }
  }

  _addHandlersShowWindow() {
    this._btnOpen.addEventListener('click', this.toggleWindow.bind(this))
  }
  _addHandlerCloseWindow() {
    this._btnClose.addEventListener('click', this.toggleWindow.bind(this))
    this._overlay.addEventListener('click', this.toggleWindow.bind(this))
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !this._window.classList.contains('hidden')) {
        this.toggleWindow();
      }
    }.bind(this))
  }

  addHandlerUpload(handler) {
    this._parentElement.addEventListener('click', function (e) {
      e.preventDefault();
      const btn = e.target.closest('.upload__btn');
      if (!btn) return;
      const dataArr = [...new FormData(this)]; // is a super useful browser Web API for working with forms.
      const data = Object.fromEntries(dataArr); // transforms list of key-value pairs into an object
      handler(data);
    })
  }
}

export default new AddRecipeView();
