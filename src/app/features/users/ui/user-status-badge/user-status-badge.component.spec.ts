import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { UserStatusBadgeComponent } from './user-status-badge.component';

describe('UserStatusBadgeComponent', () => {
  let fixture: ComponentFixture<UserStatusBadgeComponent>;
  let component: UserStatusBadgeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserStatusBadgeComponent, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(UserStatusBadgeComponent);
    component = fixture.componentInstance;
    component.status = 'ATIVO';
    fixture.detectChanges();
  });

  it('deve ser criado', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir o rótulo correspondente ao status atual', () => {
    expect(component.statusLabel).toBe('Ativo');

    component.status = 'BLOQUEADO';
    expect(component.statusLabel).toBe('Bloqueado');
  });

  it('deve emitir statusChange ao selecionar um status diferente', () => {
    const spy = jest.fn();
    component.statusChange.subscribe(spy);

    component.select('PENDENTE');

    expect(spy).toHaveBeenCalledWith('PENDENTE');
  });

  it('não deve emitir statusChange ao selecionar o mesmo status atual', () => {
    const spy = jest.fn();
    component.statusChange.subscribe(spy);

    component.select('ATIVO');

    expect(spy).not.toHaveBeenCalled();
  });

  it('deve renderizar a classe CSS correspondente ao status', () => {
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.status-badge');
    expect(button.className).toContain('status-badge--ativo');
  });
});
