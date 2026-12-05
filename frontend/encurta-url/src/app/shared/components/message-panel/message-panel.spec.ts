import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessagePanel } from './message-panel';
import { MESSAGES } from './MESSAGES';
import { MessagesService } from './messages-service';

describe('MessagePanel', () => {
  let component: MessagePanel;
  let fixture: ComponentFixture<MessagePanel>;
  let messagesService: MessagesService;

  const query = (selector: string) => fixture.nativeElement.querySelector(selector);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessagePanel],
    }).compileComponents();

    messagesService = TestBed.inject(MessagesService);
    fixture = TestBed.createComponent(MessagePanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve ser criado', () => {
    expect(component).toBeTruthy();
  });

  it('não deve ser exibido sem uma mensagem', () => {
    expect(query('#message-panel')).toBeFalsy();
  });

  it('deve ser exibido se existir uma mensagem', () => {
    messagesService.addMessage(MESSAGES.LINK_SUCCESS('https://encurtaurl.net/1lT0Z1MeWW'));
    fixture.detectChanges();

    expect(query('#message-panel')).toBeTruthy();
  });

  it('deve exibir campo para copiar link', () => {
    messagesService.addMessage(MESSAGES.LINK_SUCCESS('https://encurtaurl.net/1lT0Z1MeWW'));
    fixture.detectChanges();

    expect(query('app-copy-field')).toBeTruthy();
  });

  it('deve exibir mensagem de erro', () => {
    messagesService.addMessage(MESSAGES.API_UNEXPECTED_ERROR());
    fixture.detectChanges();

    expect(query('#message-panel').getAttribute('data-message-type')).toBe('error');
    expect(query('#message-panel-error-icon').classList).toContain('fa-circle-exclamation');
    expect(query('#message-panel-content p').textContent).toContain('Ocorreu um erro inesperado.');
  });

  it('deve exibir o QR code com opção de download', () => {
    messagesService.addMessage(MESSAGES.QRCODE_SUCCESS('blob:qrcode'));
    fixture.detectChanges();

    expect(query('#qrcode-img').getAttribute('src')).toBe('blob:qrcode');
    expect(query('#qrcode-download').getAttribute('download')).toBe('qr-code.png');
  });

  it('deve recolher e expandir a mensagem ao clicar na seta', () => {
    messagesService.addMessage(MESSAGES.API_UNEXPECTED_ERROR());
    fixture.detectChanges();

    const toggle: HTMLButtonElement = query('#message-panel-toggle');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    toggle.click();
    fixture.detectChanges();
    expect(query('#message-panel').classList).toContain('collapsed');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(query('#message-panel-content p')).toBeTruthy();

    toggle.click();
    fixture.detectChanges();
    expect(query('#message-panel').classList).not.toContain('collapsed');
  });

  it('deve expandir novamente ao receber uma nova mensagem', () => {
    messagesService.addMessage(MESSAGES.API_UNEXPECTED_ERROR());
    fixture.detectChanges();

    query('#message-panel-toggle').click();
    fixture.detectChanges();
    expect(component.isCollapsed()).toBe(true);

    messagesService.addMessage(MESSAGES.LINK_SUCCESS('https://encurtaurl.net/1lT0Z1MeWW'));
    fixture.detectChanges();
    expect(component.isCollapsed()).toBe(false);
    expect(query('#message-panel').classList).not.toContain('collapsed');
  });
});
