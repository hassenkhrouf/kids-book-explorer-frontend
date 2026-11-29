import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { Book } from '../models/book.model';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BookService {

    private apiUrl = environment.apiUrl;
    private http = inject(HttpClient);

    /**
     * The original Spring Boot backend was hosted on a free tier that is no
     * longer available. When the API cannot be reached we fall back to a small
     * local catalogue so the demo remains fully browsable (and new books are
     * kept in localStorage).
     */
    private readonly storageKey = 'kids-book-explorer-books';

    private readonly seedBooks: Book[] = [
        {
            id: 1,
            title: 'The Brave Little Star',
            description: 'A tiny star leaves the night sky to discover why the world below has gone quiet.',
            category: 'Adventure',
            imageUrl: this.cover('The Brave Little Star', '#4f46e5', '#0ea5e9'),
            content: `High above the sleeping hills, a little star named Pip twinkled all alone. Every other star was busy, so Pip decided to slide down the sky and see the world for itself.

The journey was long. Pip bounced over clouds, tiptoed past a sleepy moon, and landed softly in a field of silver grass. There it met a lost firefly who could not find its way home.

Pip used its own gentle light to guide the firefly back to the old oak tree. In return, the firefly promised to keep the field glowing every night. From that day on, Pip was known as the bravest little star in the sky.`
        },
        {
            id: 2,
            title: 'The Secret Map',
            description: 'Two friends follow a crumpled map and learn that the best treasure is a shared adventure.',
            category: 'Adventure',
            imageUrl: this.cover('The Secret Map', '#0f766e', '#22c55e'),
            content: `Maya found the map inside an old biscuit tin. It showed a winding path, three tall trees, and a red X beside a tiny drawing of a boat.

She and Sam packed apples, a rope, and a flashlight. They crossed the stream on stepping stones and counted the trees one by one. At the third tree they discovered a wooden box, but it was empty except for a note.

The note said: "The treasure is the way you helped each other get here." Maya and Sam laughed, then drew their own map so the next explorers could find the trail too.`
        },
        {
            id: 3,
            title: 'Luna and the Moon Garden',
            description: 'A curious girl plants a silver seed and grows a garden that only blooms at night.',
            category: 'Fairy Tales',
            imageUrl: this.cover('Luna and the Moon Garden', '#7c3aed', '#db2777'),
            content: `Luna loved the night more than anyone in her village. One evening, a silver seed fell from the sky and landed in her palm.

She planted it beside her window and watered it with dew. By morning, a small silver shoot had appeared. By the next full moon, the shoot had become a garden full of glowing flowers.

The flowers sang softly whenever the wind blew. Luna learned their song and taught it to the village children. Now, on clear nights, you can still hear the moon garden humming its lullaby.`
        },
        {
            id: 4,
            title: 'The Talking Teapot',
            description: 'An old teapot grants three small wishes, but only if the wishes are kind.',
            category: 'Fairy Tales',
            imageUrl: this.cover('The Talking Teapot', '#b45309', '#f59e0b'),
            content: `In Grandma Rosa's kitchen sat a blue teapot with a chipped spout. One rainy afternoon it sneezed, and then it spoke.

"I can grant three wishes," said the teapot, "but only wishes that help someone else."

Rosa's granddaughter wished for warm bread for the neighbour, new boots for the postman, and a song for the sad old dog at the gate. With each wish the teapot grew a little brighter.

When the third wish was made, the teapot smiled. "You have used your wishes well," it said, and it never spoke again, though it always poured the sweetest tea.`
        },
        {
            id: 5,
            title: 'Count with Colors',
            description: 'A bright counting book that turns numbers into a rainbow of everyday things.',
            category: 'Education',
            imageUrl: this.cover('Count with Colors', '#dc2626', '#f97316'),
            content: `One red apple rolling on the floor. Two orange leaves outside the door.

Three yellow ducks swimming in a row. Four green frogs with toes to show.

Five blue boats bobbing on the sea. Six purple kites flying free.

Count them slowly, count them twice. Numbers and colors make learning nice!`
        },
        {
            id: 6,
            title: 'The Alphabet Train',
            description: 'All aboard a cheerful train that carries one letter in every carriage.',
            category: 'Education',
            imageUrl: this.cover('The Alphabet Train', '#1d4ed8', '#06b6d4'),
            content: `The alphabet train leaves the station at eight. Carriage A carries apples, and carriage B carries a bear.

Carriage C is full of cats, and D holds a drum. E has an elephant who is trying not to sneeze.

At the end of the line, the conductor waves a flag. "Well done, passengers! You have travelled from A to Z."

The children clap as the train puffs away, ready to pick up a new set of letters tomorrow.`
        }
    ];

    getAllBooks(): Observable<Book[]> {
        return this.http.get<Book[]>(this.apiUrl).pipe(
            catchError(() => of(this.localBooks()))
        );
    }

    getBookById(id: number): Observable<Book> {
        return this.http.get<Book>(`${this.apiUrl}/${id}`).pipe(
            catchError(() => {
                const book = this.localBooks().find(item => item.id === id);
                return book ? of(book) : throwError(() => new Error('Book not found'));
            })
        );
    }

    searchBooks(keyword: string): Observable<Book[]> {
        return this.http.get<Book[]>(`${this.apiUrl}/search?keyword=${encodeURIComponent(keyword)}`).pipe(
            catchError(() => {
                const term = keyword.trim().toLowerCase();
                return of(this.localBooks().filter(book =>
                    book.title.toLowerCase().includes(term) ||
                    book.description.toLowerCase().includes(term)
                ));
            })
        );
    }

    getBooksByCategory(category: string): Observable<Book[]> {
        return this.http.get<Book[]>(`${this.apiUrl}/category/${encodeURIComponent(category)}`).pipe(
            catchError(() => of(this.localBooks().filter(book =>
                book.category.toLowerCase() === category.toLowerCase()
            )))
        );
    }

    saveBook(book: Book): Observable<Book> {
        return this.http.post<Book>(this.apiUrl, book).pipe(
            catchError(() => {
                const created: Book = { ...book, id: Date.now() };
                this.persist([...this.localBooks(), created]);
                return of(created);
            })
        );
    }

    private localBooks(): Book[] {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed;
                }
            }
        } catch {
            // Ignore malformed storage and use the seed catalogue.
        }
        this.persist(this.seedBooks);
        return [...this.seedBooks];
    }

    private persist(books: Book[]): void {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(books));
        } catch {
            // Storage may be unavailable (private mode); the demo still works in memory.
        }
    }

    private cover(title: string, from: string, to: string): string {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
</linearGradient></defs>
<rect width="400" height="520" rx="18" fill="url(#g)"/>
<circle cx="330" cy="80" r="46" fill="rgba(255,255,255,0.18)"/>
<circle cx="70" cy="440" r="70" fill="rgba(255,255,255,0.12)"/>
<text x="200" y="250" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="700" fill="#ffffff" text-anchor="middle">${title}</text>
<text x="200" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="18" fill="rgba(255,255,255,0.85)" text-anchor="middle">Kids Book Explorer</text>
</svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
}
