import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';

import { AppComponent } from './app.component';

describe('AppComponent', () => {

  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Debe crear la aplicacion', () => {
    expect(component).toBeTruthy();
  });

  it('Debe tener el titulo correcto', () => {
    expect(component.title).toBe('foroconnect-frontend');
  });

  it('Debe contener el RouterOutlet', () => {

    const routerOutlet = fixture.debugElement.query(
      By.directive(RouterOutlet)
    );

    expect(routerOutlet).not.toBeNull();
  });

});