import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosForm } from './documentos-form';

describe('DocumentosForm', () => {
  let component: DocumentosForm;
  let fixture: ComponentFixture<DocumentosForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentosForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentosForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
