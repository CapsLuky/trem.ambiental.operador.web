import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReciclavelComponent } from './reciclavel.component';

describe('ReciclavelComponent', () => {
  let component: ReciclavelComponent;
  let fixture: ComponentFixture<ReciclavelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReciclavelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReciclavelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
