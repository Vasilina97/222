class CinemaApp {
    constructor() {
        this.api = new CinemaAPI();
        this.bookingSystem = new BookingSystem();
        this.movies = [];
        this.genres = new Set();
        
        this.init();
    }

    async init() {
        await this.loadMovies();
        this.setupEventListeners();
        this.renderMovies();
        this.populateGenreFilter();
    }

    async loadMovies() {
        try {
            this.movies = await this.api.getMovies();
        } catch (error) {
            console.error('Error loading movies:', error);
            this.showError('Ошибка загрузки фильмов');
        }
    }

    setupEventListeners() {
        // Поиск
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.filterMovies(e.target.value, document.getElementById('genre-filter').value);
        });

        // Фильтр по жанру
        document.getElementById('genre-filter').addEventListener('change', (e) => {
            this.filterMovies(document.getElementById('search-input').value, e.target.value);
        });
    }

    populateGenreFilter() {
        this.movies.forEach(movie => {
            if (movie.genre) {
                this.genres.add(movie.genre);
            }
        });

        const genreFilter = document.getElementById('genre-filter');
        this.genres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            genreFilter.appendChild(option);
        });
    }

    filterMovies(searchTerm = '', genre = '') {
        let filteredMovies = this.movies;

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredMovies = filteredMovies.filter(movie => 
                movie.title.toLowerCase().includes(term) ||
                movie.description.toLowerCase().includes(term)
            );
        }

        if (genre) {
            filteredMovies = filteredMovies.filter(movie => movie.genre === genre);
        }

        this.renderMovies(filteredMovies);
    }

    renderMovies(moviesToRender = this.movies) {
        const container = document.getElementById('movies-container');
        
        if (moviesToRender.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <p class="text-muted">Фильмы не найдены</p>
                </div>
            `;
            return;
        }

        container.innerHTML = moviesToRender.map(movie => `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card movie-card h-100">
                    <img src="${movie.poster ? movie.poster : 'images/default-poster.jpg'}" 
                         class="card-img-top" alt="${movie.title}"
                         onerror="this.src='images/default-poster.jpg'">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${movie.title}</h5>
                        <p class="card-text flex-grow-1">${this.truncateText(movie.description, 150)}</p>
                        <div class="movie-meta mb-2">
                            <small class="text-muted">
                                ${movie.genre ? `Жанр: ${movie.genre}` : ''}<br>
                                ${movie.duration ? `Длительность: ${movie.duration} мин.` : ''}
                            </small>
                        </div>
                        <button class="btn btn-primary mt-auto show-screenings" 
                                data-movie-id="${movie.id}">
                            Выбрать сеанс
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Добавляем обработчики для кнопок выбора сеанса
        container.querySelectorAll('.show-screenings').forEach(button => {
            button.addEventListener('click', (e) => {
                const movieId = e.target.dataset.movieId;
                this.showScreeningsModal(movieId);
            });
        });
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }

    async showScreeningsModal(movieId) {
        try {
            const screenings = await this.api.getScreenings({ movie: movieId });
            const movie = this.movies.find(m => m.id == movieId);
            
            this.renderScreeningsModal(movie, screenings);
        } catch (error) {
            console.error('Error loading screenings:', error);
            alert('Ошибка загрузки сеансов');
        }
    }

    renderScreeningsModal(movie, screenings) {
        const modalBody = document.getElementById('screeningsModalBody');
        const modalTitle = document.getElementById('screeningsModalTitle');
        
        modalTitle.textContent = `Сеансы: ${movie.title}`;
        
        if (screenings.length === 0) {
            modalBody.innerHTML = '<p class="text-muted">Нет доступных сеансов</p>';
        } else {
            modalBody.innerHTML = screenings.map(screening => `
                <div class="screening-item card mb-3">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-6">
                                <h6>${new Date(screening.start_time).toLocaleString()}</h6>
                                <small class="text-muted">
                                    Зал: ${screening.hall_name}<br>
                                    Доступно мест: ${screening.available_seats}
                                </small>
                            </div>
                            <div class="col-md-4">
                                <strong>${parseFloat(screening.price).toFixed(2)} руб.</strong>
                            </div>
                            <div class="col-md-2">
                                <button class="btn btn-success btn-sm book-screening" 
                                        data-screening='${JSON.stringify(screening).replace(/'/g, "\\'")}'>
                                    Выбрать
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        // Добавляем обработчики для кнопок бронирования
        modalBody.querySelectorAll('.book-screening').forEach(button => {
            button.addEventListener('click', (e) => {
                const screening = JSON.parse(e.target.dataset.screening);
                this.bookingSystem.showBookingModal(screening);
                
                // Закрываем модальное окно сеансов
                const screeningsModal = bootstrap.Modal.getInstance(document.getElementById('screeningsModal'));
                screeningsModal.hide();
            });
        });

        const modal = new bootstrap.Modal(document.getElementById('screeningsModal'));
        modal.show();
    }

    showError(message) {
        const container = document.getElementById('movies-container');
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger" role="alert">
                    ${message}
                </div>
            </div>
        `;
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    new CinemaApp();
});