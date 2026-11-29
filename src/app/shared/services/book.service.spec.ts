import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { BookService } from './book.service';
import { environment } from '../../../environments/environment';

const STORAGE_KEY = 'kids-book-explorer-books';

describe('BookService', () => {
  let service: BookService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BookService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('returns the API catalogue when the backend answers', () => {
    const remote = [
      { id: 10, title: 'Remote book', description: '', category: 'Adventure', imageUrl: '', content: '' },
    ];

    let result: unknown;
    service.getAllBooks().subscribe((books) => (result = books));

    const request = httpMock.expectOne(environment.apiUrl);
    expect(request.request.method).toBe('GET');
    request.flush(remote);

    expect(result).toEqual(remote);
  });

  it('falls back to the local catalogue when the backend fails', () => {
    let result: Array<{ title: string }> = [];
    service.getAllBooks().subscribe((books) => (result = books));

    httpMock
      .expectOne(environment.apiUrl)
      .flush('backend down', { status: 500, statusText: 'Server Error' });

    expect(result).toHaveLength(6);
    expect(result[0].title).toBe('The Brave Little Star');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('The Brave Little Star');
  });

  it('searches the local catalogue case-insensitively', () => {
    let result: Array<{ title: string }> = [];
    service.searchBooks('STAR').subscribe((books) => (result = books));

    httpMock
      .expectOne(`${environment.apiUrl}/search?keyword=STAR`)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('The Brave Little Star');
  });

  it('filters the local catalogue by category', () => {
    let result: Array<{ category: string }> = [];
    service.getBooksByCategory('fairy tales').subscribe((books) => (result = books));

    httpMock
      .expectOne(`${environment.apiUrl}/category/fairy%20tales`)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(result).toHaveLength(2);
    expect(result.every((book) => book.category === 'Fairy Tales')).toBe(true);
  });

  it('finds a seed book by id when the backend is unavailable', () => {
    let result: { title: string } | undefined;
    service.getBookById(3).subscribe((book) => (result = book));

    httpMock
      .expectOne(`${environment.apiUrl}/3`)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(result?.title).toBe('Luna and the Moon Garden');
  });

  it('errors for an unknown id when the backend is unavailable', () => {
    let message = '';
    service.getBookById(999).subscribe({
      error: (error: Error) => (message = error.message),
    });

    httpMock
      .expectOne(`${environment.apiUrl}/999`)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(message).toBe('Book not found');
  });

  it('keeps a new book in localStorage when saving offline', () => {
    const draft = {
      title: 'A Brand New Story',
      description: 'Written in the demo.',
      category: 'Adventure',
      imageUrl: '',
      content: 'Once upon a time.',
    };

    let created: { id: number; title: string } | undefined;
    service.saveBook(draft as never).subscribe((book) => (created = book));

    httpMock
      .expectOne(environment.apiUrl)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(created?.title).toBe('A Brand New Story');
    expect(created?.id).toBeGreaterThan(0);

    let all: Array<{ title: string }> = [];
    service.getAllBooks().subscribe((books) => (all = books));
    httpMock
      .expectOne(environment.apiUrl)
      .flush('down', { status: 500, statusText: 'Server Error' });

    expect(all).toHaveLength(7);
    expect(all.map((book) => book.title)).toContain('A Brand New Story');
  });
});
