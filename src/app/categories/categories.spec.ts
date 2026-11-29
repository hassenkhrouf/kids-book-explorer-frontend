import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Categories } from './categories';
import { BookService } from '../shared/services/book.service';
import { Book } from '../shared/models/book.model';

const adventure: Book = {
  id: 1,
  title: 'The Brave Little Star',
  description: 'A tiny star.',
  category: 'Adventure',
  imageUrl: '',
  content: 'Story',
};

const tale: Book = {
  id: 3,
  title: 'Luna and the Moon Garden',
  description: 'A silver seed.',
  category: 'Fairy Tales',
  imageUrl: '',
  content: 'Story',
};

describe('Categories', () => {
  let component: Categories;
  let fixture: ComponentFixture<Categories>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Categories],
      providers: [
        provideRouter([]),
        {
          provide: BookService,
          useValue: {
            getAllBooks: () => of([adventure, tale]),
            getBooksByCategory: (category: string) =>
              of(
                [adventure, tale].filter(
                  (book) => book.category === category,
                ),
              ),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Categories);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('lists the known categories', () => {
    expect(component.categoryList).toEqual([
      'Adventure',
      'Fairy Tales',
      'Education',
    ]);
  });

  it('filters books by the selected category', () => {
    component.selectCategory('Fairy Tales');

    let titles: string[] = [];
    component.books$.subscribe((books) => (titles = books.map((b) => b.title)));
    expect(titles).toEqual(['Luna and the Moon Garden']);
    expect(component.selectedCategory).toBe('Fairy Tales');
  });

  it('clears the filter when showing all books', () => {
    component.selectCategory('Adventure');
    component.showAll();

    expect(component.selectedCategory).toBe('');
  });
});
