import { TestBed } from '@angular/core/testing';

import { ReciclavelService } from './reciclavel.service';

describe('ReciclavelService', () => {
  let service: ReciclavelService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReciclavelService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
