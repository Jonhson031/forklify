import View from './View.js';
import icons from 'url:../../img/icons.svg';


class PaginationView extends View {
    _parentElement = document.querySelector('.pagination');

    addHandlerClick(handler) {
        this._parentElement.addEventListener('click', function (e) {
            const btn = e.target.closest('.btn--inline');
            if (!btn) return;
            const goToPage = +btn.dataset.goto; // + to convert to Numbers
            handler(goToPage);
        });
    }

    _generateButton(direction) {
        const btnDirection = direction === 'next' ? this._data.page + 1 : this._data.page - 1;
        return `<button data-goto="${btnDirection}" class="btn--inline pagination__btn--${direction}">
            <span>Page ${btnDirection}</span>
            <svg class="search__icon">
                <use href="${icons}#icon-arrow-right"></use>
            </svg>
          </button>`
    }

    _generateHTML() {
        const numPages = Math.ceil(this._data.results.length / this._data.resultPerPage)
        const curPage = this._data.page;
        // Page 1, and there are other pages:
        if (curPage === 1 && numPages > 1) {
            return this._generateButton('next')
        }

        // Last Page
        if (curPage === numPages && numPages > 1) {
            return this._generateButton('prev')
        }

        // Other Page
        if (curPage < numPages) {
            return this._generateButton('prev') + this._generateButton('next');
        }

        // Page 1, and there are NO other pages:
        return ``;
    }
}
export default new PaginationView();