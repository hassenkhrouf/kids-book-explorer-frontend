import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AddBookForm } from './add-book-form';
import { BookService } from '../services/book.service';

describe('AddBookForm', () => {
  let component: AddBookForm;
  let fixture: ComponentFixture<AddBookForm>;
  let saved: number;

  beforeEach(async () => {
    saved = 0;

    await TestBed.configureTestingModule({
      imports: [AddBookForm],
      providers: [
        {
          provide: BookService,
          useValue: {
            saveBook: (book: unknown) => {
              saved += 1;
              return of(book);
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBookForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create with an invalid empty form', () => {
    expect(component).toBeTruthy();
    expect(component.bookForm.invalid).toBe(true);
  });

  it('does not submit an invalid form', () => {
    component.onSubmit();

    expect(saved).toBe(0);
    expect(component.isSubmitting).toBe(false);
  });

  it('saves a valid book and resets the form', () => {
    component.bookForm.setValue({
      title: 'A New Story',
      description: 'Something short.',
      category: 'Adventure',
      imageUrl: '',
      content: 'Once upon a time.',
    });

    component.onSubmit();

    expect(saved).toBe(1);
    expect(component.bookForm.value.title).toBeNull();
    expect(component.isSubmitting).toBe(false);
  });
});
