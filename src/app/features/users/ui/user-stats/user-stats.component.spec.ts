import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserStatsComponent } from './user-stats.component';

describe('UserStatsComponent', () => {
  let fixture: ComponentFixture<UserStatsComponent>;
  let component: UserStatsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserStatsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserStatsComponent);
    component = fixture.componentInstance;
  });

  it('deve ser criado', () => {
    component.total = 10;
    component.active = 8;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('deve exibir o total, ativos e último acesso informados', () => {
    component.total = 24;
    component.active = 22;
    component.lastAccessLabel = 'Hoje, 09:42';
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('24');
    expect(text).toContain('22');
    expect(text).toContain('Hoje, 09:42');
  });

  it('deve usar "—" como valor padrão de último acesso quando não informado', () => {
    component.total = 0;
    component.active = 0;
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('—');
  });
});
