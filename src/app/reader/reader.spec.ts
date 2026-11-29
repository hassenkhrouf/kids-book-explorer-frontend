import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Reader } from './reader';
import { BookService } from '../shared/services/book.service';
import { Book } from '../shared/models/book.model';

const book: Book = {
  id: 1,
  title: 'The Brave Little Star',
  description: 'A tiny star leaves the night sky.',
  category: 'Adventure',
  imageUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
  content: `${'A'.repeat(300)}\n\n${'B'.repeat(300)}`,
};

describe('Reader', () => {
  let component: Reader;
  let fixture: ComponentFixture<Reader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reader],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ id: '1' }) } },
        { provide: BookService, useValue: { getBookById: () => of(book) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Reader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the selected book title', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('The Brave Little Star');
  });

  it('moves forward and back between pages', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Page 1 of');

    component.goNext(2);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element.textContent).toContain('Page 2 of');

    component.goPrev();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element.textContent).toContain('Page 1 of');
  });
});
