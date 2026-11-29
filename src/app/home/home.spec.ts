import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Home } from './home';
import { BookService } from '../shared/services/book.service';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        {
          provide: BookService,
          useValue: {
            getAllBooks: () => of([]),
            searchBooks: () => of([]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an empty state when there are no books', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('No books found');
  });

  it('resets to the first page when the search changes', () => {
    component.currentPage = 3;
    component.searchTerm = 'star';

    component.onSearch();

    expect(component.currentPage).toBe(1);
  });

  it('paginates six books per page', () => {
    const books = Array.from({ length: 14 }, (_, index) => ({ id: index + 1 }));
    expect(component.booksPerPage).toBe(6);
    expect(component.getTotalPages(books as never)).toBe(3);
    expect(component.getPaginatedBooks(books as never)).toHaveLength(6);
  });
});
